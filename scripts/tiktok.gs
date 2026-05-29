function subirMiniaturasADrive() {
  const hoja = SpreadsheetApp.getActiveSpreadsheet().getActiveSheet();
  const ultimaFila = hoja.getLastRow();
  const datos = hoja.getRange("D2:D" + ultimaFila).getValues();
  const carpetaNombre = "CLIENT TIKTOK";
  const columnaDestino = 12; // Columna L

  const carpeta = obtenerOCrearCarpeta(carpetaNombre);

  for (let i = 0; i < datos.length; i++) {
    const url = datos[i][0];
    const fila = i + 2;

    if (!url || typeof url !== 'string' || !url.startsWith("http")) {
      hoja.getRange(fila, columnaDestino).setValue("URL inválida");
      continue;
    }

    try {
      const response = UrlFetchApp.fetch(url, { muteHttpExceptions: true });

      if (response.getResponseCode() !== 200) {
        hoja.getRange(fila, columnaDestino).setValue("No se pudo descargar");
        continue;
      }

      const blob = response.getBlob().setName(`miniatura_${fila}.jpg`);
      const archivo = carpeta.createFile(blob);
      archivo.setSharing(DriveApp.Access.ANYONE_WITH_LINK, DriveApp.Permission.VIEW);

      // Direct view URL — renders as image thumbnail in Looker Studio
      const enlaceLooker = `https://drive.google.com/uc?export=view&id=${archivo.getId()}`;
      hoja.getRange(fila, columnaDestino).setValue(enlaceLooker);

    } catch (error) {
      hoja.getRange(fila, columnaDestino).setValue("ERROR");
      Logger.log(`Error en fila ${fila}: ${error}`);
    }
  }

  SpreadsheetApp.flush();
}

function obtenerOCrearCarpeta(nombre) {
  const carpetas = DriveApp.getFoldersByName(nombre);
  return carpetas.hasNext() ? carpetas.next() : DriveApp.createFolder(nombre);
}
