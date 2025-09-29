import axios from 'axios';
import * as cheerio from 'cheerio';
import ExcelJS from 'exceljs';

const id = 141, cid = 234, pid = 166; // ID:s have been manually checked from official websites due to its lack of logic
const startMID = 4960; // current starMID for regular season 2025-2026
const endMID = 5068;  // current endMID for regular season 2025-2026

const allRows = [];

const headers = [
  "DATAT", "Set1", "Set2", "Set3", "Set4", "Set5",
  "PTS-YHT", "BP", "+/-", "IGNORE1", "Syötöt YHT.", "Syöttö Virh.", "ACEs", "Rectot",
  "RecErr", "RecPos%", "RecPerf%", "IGNORE2", "IGNORE3", "Att Total", "AttErr",
  "BlockedAtt", "AttPTS", "AttEff%", "IGNORE4", "BLKpts"
];

for (let mID = startMID; mID <= endMID; mID++) {
  const url = `https://lml-web.dataproject.com/MatchStatistics.aspx?mID=${mID}&ID=${id}&CID=${cid}&PID=${pid}&type=LegList`; // scrape url

  try {
    const res = await axios.get(url);
    const $ = cheerio.load(res.data);

    const homeTeam = $('#Content_Main_LBL_HomeTeam').text().trim();
    const awayTeam = $('#Content_Main_LBL_GuestTeam').text().trim();
    const totals = $('tr.Tabellino_Row_Totals');
    const matchData = totals.slice(0, 2);

    const setString = $('#Content_Main_LB_SetsPartials').text().trim();
    let homePoints = 0;
    let awayPoints = 0;

    if (setString) {
      const sets = setString.split(/\s+/);
      sets.forEach(set => {
        const [h, a] = set.split('/').map(n => parseInt(n, 10));
        if (!isNaN(h) && !isNaN(a)) {
          homePoints += h;
          awayPoints += a;
        }
      });
    }

    const wonSetsHome = parseInt($('#Content_Main_LBL_WonSetHome').text().trim(), 10) || 0;
    const wonSetsGuest = parseInt($('#Content_Main_LBL_WonSetGuest').text().trim(), 10) || 0;

    if (matchData.length === 2) {
      // Scrape attack (#SpikeTot) for both teams directly from the box score
      const spikeTotHome = parseInt($(matchData[0]).find('#SpikeTot').text().trim(), 10) || 0;
      const spikeTotAway = parseInt($(matchData[1]).find('#SpikeTot').text().trim(), 10) || 0;

      matchData.each((i, row) => {
        const isHome = i === 0;
        const teamName = isHome ? homeTeam : awayTeam;

        const rowData = {
          MatchID: mID,
          Team: teamName,
          WonPoints: isHome ? homePoints : awayPoints,
          LostPoints: isHome ? awayPoints : homePoints,
          WonSets: isHome ? wonSetsHome : wonSetsGuest,
          LostSets: isHome ? wonSetsGuest : wonSetsHome,
          OpponentAttacks: isHome ? spikeTotAway : spikeTotHome  // add the opponent's attack data to the cross due the efficiency calculations
        };

        const tds = $(row).find('td');
        const maxColumns = headers.length;

        tds.slice(1, maxColumns + 1).each((j, td) => {
          const headerKey = headers[j];
          if (headerKey) {
            let text = $(td).text().trim().replace(/\s+/g, ' ');
            if (text === '-') text = '0'; // replace "-" --> "0" from the box score 
            rowData[headerKey] = text;
          }
        });

        allRows.push(rowData);
      });

      console.log(`✅ Match Scraped for the mID=${mID}`);
    } else {
      console.log(`⚠️ No data found for the mID=${mID}`);
    }

  } catch (error) {
    console.log(`❌ Error mID=${mID}: ${error.message}`);
  }
}

// Create and fill Excel-file
const workbook = new ExcelJS.Workbook();
const sheet = workbook.addWorksheet('Stats');

// Sarakeotsikot
sheet.columns = [
  { header: 'MatchID', key: 'MatchID', width: 10 },
  { header: 'Team', key: 'Team', width: 25 },
  { header: 'WonSets', key: 'WonSets', width: 10 },
  { header: 'LostSets', key: 'LostSets', width: 10 },
  { header: 'WonPoints', key: 'WonPoints', width: 12 },
  { header: 'LostPoints', key: 'LostPoints', width: 12 },
  ...headers.map(h => ({ header: h, key: h, width: 12 })), // custom named columns = total rows  
  { header: 'OpponentAttacks', key: 'OpponentAttacks', width: 18 }, // opponent attacks total

];

// Add rows
allRows.forEach(row => sheet.addRow(row));

// Write the file
await workbook.xlsx.writeFile('naistenLentisStats.xlsx');

console.log('📊 Tallennettu naistenLentisStats.xlsx');
