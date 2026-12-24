# kk-office

A small spreadsheet and a small document editor, each in a single HTML file. Nothing to install and no account: open the file in a browser and start typing. Your data is saved in IndexedDB, a database inside your own browser, and is [never sent to a server](#where-your-data-is-kept).

- **Spreadsheet:** [open in browser](https://kkovac.github.io/kk-office/sheet.html) or download [sheet.html](https://github.com/kkovac/kk-office/blob/main/sheet.html)
- **Document editor:** [open in browser](https://kkovac.github.io/kk-office/doc.html) or download [doc.html](https://github.com/kkovac/kk-office/blob/main/doc.html)

The online version needs an internet connection to open. A downloaded file works without one. The version number is at the bottom of the side bar. The online version tells you there when a newer one is available. For a downloaded file, download it again and replace the old one, keeping the same file name so that it finds your data.

## Spreadsheet

![Family budget example in the spreadsheet, dark theme](docs/screenshot-sheet.png)

### Getting started

1. [Open the spreadsheet](https://kkovac.github.io/kk-office/sheet.html), or download [sheet.html](https://github.com/kkovac/kk-office/blob/main/sheet.html) and open it in your browser.
2. To try the example, click **Load an example** in the list on the left. The button is there in the online version while the spreadsheet is empty. Otherwise, download [sheet-example-en.json](https://github.com/kkovac/kk-office/blob/main/sheet-example-en.json) and load it with **Import**. It is a made-up family budget with several linked sheets.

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

1. [Open the document editor](https://kkovac.github.io/kk-office/doc.html), or download [doc.html](https://github.com/kkovac/kk-office/blob/main/doc.html) and open it in your browser.
2. To try the examples, click **Load an example** in the list on the left. The button is there in the online version while there is no text yet. Otherwise, download [doc-example-en.json](https://github.com/kkovac/kk-office/blob/main/doc-example-en.json) and open it with **Import**. The file holds four documents: a feature demo and useful commands for Linux, SQL Server (`sqlcmd`) and PostgreSQL (`psql`). **Importing it replaces all the documents in this file's database.**
3. For a Markdown example, open [doc-example-en.md](https://github.com/kkovac/kk-office/blob/main/doc-example-en.md) the same way. It is added as a new document.

### Features

- Several documents, listed on the left
- Headings, bold, italic, strikethrough, links, quotes and code
- Bulleted, numbered and task lists, and simple tables
- Pasting from Word and the web, without colours, fonts and images
- Undo and redo, light and dark theme, word count, printing and PDF
- Opens and saves Markdown (`.md`)

**Export** saves all documents from this file's database to one JSON file. Importing a JSON file **replaces everything in that one database**. Other databases are not touched, see [Where your data is kept](#where-your-data-is-kept). **MD** saves only the open document, as Markdown. Images and HTML in imported Markdown are not displayed. You see their source instead, and it is kept unchanged when you save the document as Markdown again.

## Where your data is kept

Both apps save everything automatically in **IndexedDB**, a database built into your browser. Nothing is sent to a server. Clearing the browser's data can delete it, so make an **Export** from time to time. Both apps remind you when changes have not been exported for two weeks.

The chosen theme is also kept in localStorage, so the page opens in the right colours. There are no cookies, analytics or tracking. The online version is hosted on GitHub Pages, and GitHub logs visitors' IP addresses.

Each HTML file has its own database, named after the app and the file:

| File | Database |
| --- | --- |
| `sheet.html` | `sheet:sheet` |
| `doc.html` | `doc:doc` |
| `work.html` (a copy of `doc.html`) | `doc:work` |

- **To keep several separate sets of data**, copy the HTML file under another name. The copy starts empty.
- **Importing JSON overwrites only the database of the file you have open.** The others stay as they are.
- **Each browser has its own databases.** What you write in Chrome does not appear in Firefox, even on the same computer. The same goes for separate profiles in one browser. To move data between them, use Export and Import.
- **Don't work in a private window.** Its data is deleted when you close it.
- **Keep the same file open in only one tab.** Two tabs could overwrite each other's changes, so the app warns you.
- **The online version and a downloaded file have separate databases.** Browsers keep data apart by the address a page was opened from, so the two don't see each other's data even though the database name is the same. To move data between them, use Export and Import.
- **Before renaming a file, make an Export**, then import it afterwards. Under the new name the app opens a new, empty database.
- **Give copies different names, even in different folders.** Depending on the browser, files with the same name may share a database.

### Using it on another computer

Save your exports to a folder that a sync program such as Dropbox, OneDrive, Google Drive or Syncthing keeps up to date:

1. When you finish work, choose **Export** and save the JSON file to the synced folder.
2. On the other computer, wait for the file to sync, then open it with **Import**.

Only the exported file is synced. The database stays in each browser, so putting the HTML file in the synced folder is not enough.

- **Work on one computer at a time.** Import replaces the whole database of the open file and does not merge changes.
- **Check that you import the newest file.** If your browser saves straight to Downloads, turn on the setting that asks where to save each file. Otherwise you may end up with copies such as `doc (1).json`.
- The JSON file is not encrypted, so anyone with access to the folder can read it.

## Disclaimer

This software is provided "as is", without warranty of any kind. You use it at your own risk, and the author is not liable for any damage or loss of data resulting from its use.

## License

[MIT](LICENSE) © 2026 Krešimir Kovač
