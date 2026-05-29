function subirMiniaturasInstagramSoloFilasNuevas() {
  const hoja = SpreadsheetApp.getActiveSpreadsheet().getActiveSheet();
  const ultimaFila = hoja.getLastRow();

  const urls = hoja.getRange("C2:C" + ultimaFila).getValues();
  const enlacesDrive = hoja.getRange("P2:P" + ultimaFila).getValues();
  const carpetaNombre = "CLIENT INSTAGRAM";
  const columnaDestino = 16; // Columna P

  const carpeta = obtenerOCrearCarpeta(carpetaNombre);

  for (let i = 0; i < urls.length; i++) {
    const url = urls[i][0];
    const yaExiste = enlacesDrive[i][0];
    const fila = i + 2;

    // Skip rows that already have a Drive link — avoids reprocessing
    if (yaExiste) continue;
    if (!url || typeof url !== 'string' || !url.startsWith("http")) {
      hoja.getRange(fila, columnaDestino).setValue("URL inválida");
      continue;
    }

    try {
      const respuesta = UrlFetchApp.fetch(url, { muteHttpExceptions: true });

      if (respuesta.getResponseCode() !== 200) {
        hoja.getRange(fila, columnaDestino).setValue("No se pudo descargar");
        continue;
      }

      const blob = respuesta.getBlob().setName(`miniatura_instagram_${fila}.jpg`);
      const archivo = carpeta.createFile(blob);
      archivo.setSharing(DriveApp.Access.ANYONE_WITH_LINK, DriveApp.Permission.VIEW);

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
