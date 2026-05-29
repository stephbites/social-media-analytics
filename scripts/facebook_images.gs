function subirMiniaturasFacebookImagenes() {
  const hoja = SpreadsheetApp.getActiveSpreadsheet().getActiveSheet();
  const ultimaFila = hoja.getLastRow();

  const urlsMiniaturas = hoja.getRange("D2:D" + ultimaFila).getValues();
  const enlacesExistentes = hoja.getRange("O2:O" + ultimaFila).getValues();
  const columnaDestino = 15; // Columna O
  const carpetaNombre = "CLIENT FB IMAGES";

  const carpeta = obtenerOCrearCarpeta(carpetaNombre);

  for (let i = 0; i < urlsMiniaturas.length; i++) {
    const url = urlsMiniaturas[i][0];
    const yaExiste = enlacesExistentes[i][0];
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

      const blob = respuesta.getBlob().setName(`miniatura_fb_imagen_${fila}.jpg`);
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
