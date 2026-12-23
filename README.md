# kk-office

A small spreadsheet and a small document editor, each in a single HTML file. Nothing to install and no account: open the file in a browser and start typing. The interface is in Croatian and English.

- [sheet.html](sheet.html): spreadsheet
- [doc.html](doc.html): document editor

## Spreadsheet

![Family budget example in the spreadsheet, dark theme](docs/screenshot-sheet.png)

### Getting started

1. Download [sheet.html](sheet.html) and open it in your browser.
2. To switch the language, use the language button in the toolbar (top right, or under **⋮** in a narrow window).
3. To try the example, download [sheet-example-en.json](sheet-example-en.json) and load it with **Import**. It is a made-up family budget with several linked sheets.

**Import replaces all the sheets in this file's database**, so make an **Export** first if you want to keep them. Other databases are not touched, see [Where your data is kept](#where-your-data-is-kept).

### Features

- Several sheets, with formulas that can refer to other sheets: `=SUM(January!B2:B5)`
- 20 functions, including `SUM`, `AVERAGE`, `IF`, `ROUND` and `CONCAT`
- Bold, text size, alignment, background colours and lines
- Undo and redo, pasting cells from Excel, light and dark theme
- JSON export and import, CSV export, printing

The **Help** button in the app has short instructions.

## Document editor

![Feature demo in the document editor, dark theme](docs/screenshot-doc.png)

### Getting started

1. Download [doc.html](doc.html) and open it in your browser.
2. To try the examples, download [doc-example-en.json](doc-example-en.json) and open it with **Import**. It holds four documents: a feature demo and useful commands for Linux, SQL Server (`sqlcmd`) and PostgreSQL (`psql`). **It replaces all the documents in this file's database.**
3. For a Markdown example, open [doc-example-en.md](doc-example-en.md) the same way. It is added as a new document.

### Features

- Several documents, listed on the left
- Headings, bold, italic, strikethrough, links, quotes and code
- Bulleted, numbered and task lists, and simple tables
- Pasting from Word and the web, without colours, fonts and images
- Undo and redo, light and dark theme, word count, printing and PDF
- Opens and saves Markdown (`.md`)

**Export** saves all documents from this file's database to one JSON file. Importing a JSON file **replaces everything in that one database**. Other databases are not touched, see [Where your data is kept](#where-your-data-is-kept). **MD** saves only the open document, as Markdown. Images are not supported: when you import Markdown with images, they stay as plain text.

## Where your data is kept

Both apps save everything automatically in **IndexedDB**, a database built into your browser. Nothing is sent to a server. Clearing the browser's data can delete it, so make an **Export** from time to time.

Each HTML file has its own database, named after the app and the file:

| File | Database |
| --- | --- |
| `sheet.html` | `sheet:sheet` |
| `doc.html` | `doc:doc` |
| `work.html` (a copy of `doc.html`) | `doc:work` |

- **To keep several separate sets of data**, copy the HTML file under another name. The copy starts empty.
- **Importing JSON overwrites only the database of the file you have open.** The others stay as they are.
- **Before renaming a file, make an Export**, then import it afterwards. Under the new name the app opens a new, empty database.
- **Give copies different names, even in different folders.** Depending on the browser, files with the same name may share a database.

## Hrvatski

Mala tablica i mali uređivač dokumenata, svaki u jednoj HTML datoteci, bez instalacije i računa.

**Tablica:** preuzmite [sheet.html](sheet.html) i otvorite je u pregledniku. Za primjer preuzmite [sheet-example-hr.json](sheet-example-hr.json) i učitajte ga naredbom **Uvoz**, koja zamjenjuje sve sheetove u bazi te datoteke.

**Dokumenti:** preuzmite [doc.html](doc.html) i otvorite ga u pregledniku. Za primjer preuzmite [doc-example-hr.md](doc-example-hr.md) i otvorite ga naredbom **Uvoz**, koja ga dodaje kao novi dokument. **Izvoz** sprema sve dokumente iz baze te datoteke u jednu JSON datoteku, a uvoz JSON-a zamjenjuje sve u toj bazi. **MD** sprema samo otvoreni dokument, kao Markdown. Slike nisu podržane.

**Gdje su podaci:** obje aplikacije sve automatski spremaju u **IndexedDB**, bazu ugrađenu u preglednik. Ništa se ne šalje na poslužitelj. Brisanje podataka preglednika može obrisati i nju, zato povremeno napravite **Izvoz**.

Svaka HTML datoteka ima svoju bazu, nazvanu po aplikaciji i imenu datoteke: `sheet.html` koristi `sheet:sheet`, `doc.html` koristi `doc:doc`, a kopija `doc.html` pod imenom `posao.html` koristi `doc:posao`.

- **Za više odvojenih skupova podataka** kopirajte HTML datoteku pod drugim imenom. Kopija kreće prazna.
- **Uvoz JSON-a prepisuje samo bazu otvorene datoteke.** Ostale baze ostaju netaknute.
- **Prije preimenovanja datoteke napravite Izvoz**, a poslije Uvoz. Pod novim imenom aplikacija otvara novu, praznu bazu.
- **Kopijama dajte različita imena, i kad su u različitim mapama.** Ovisno o pregledniku, datoteke istog imena mogu dijeliti bazu.

## Disclaimer / Odricanje od odgovornosti

This software is provided "as is", without warranty of any kind. You use it at your own risk, and the author is not liable for any damage or loss of data resulting from its use.

Softver se daje „kakav jest”, bez ikakvog jamstva. Koristite ga na vlastitu odgovornost, a autor ne odgovara za štetu ni gubitak podataka nastao njegovom upotrebom.

## License / Licenca

[MIT](LICENSE) © 2026 Krešimir Kovač
