Node.js-pohjainen web scraper, joka hakee lentopallo-otteluiden joukkuekohtaiset tilastot DataProject-alustalta ja tallentaa ne rakenteelliseen Excel-muotoon jatkoanalyysiä varten.

Projekti on rakennettu tukemaan tilastollista analyysiä, mallinnusta ja urheiludatan jatkokäyttöä (esim. vedonlyöntimallit, suorituskykymittarit).
Projektia voisi jatkojalostaa mm. tallentamalla tietokantaan sekä integroimalla kerätty data tilastolliseen malliin.
---

## Projektin tavoite

- Automatisoida lentopallo-otteluiden tilastodatan kerääminen
- Muuntaa epäyhtenäinen HTML-data analyysikelpoiseen muotoon
- Tallentaa data Exceliin jatkokäsittelyä ja backtestausta varten

---

##  Teknologiat

- Node.js
- Axios – HTTP-pyyntöjen tekeminen
- Cheerio – HTML-datan jäsentäminen (jQuery-tyylinen)
- ExcelJS – Excel-tiedostojen luonti ja muokkaus
- JavaScript (ES Modules)
