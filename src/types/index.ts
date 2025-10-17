export interface ImportResult {
  total: number;
  creados: number;
  duplicados: number;
  skipped: { username: string; dni: string }[];
}

export interface UploadedExcelFile extends Express.Multer.File {
  buffer: Buffer;
}

export interface XLSXDateCode {
  y: number; // año
  m: number; // mes
  d: number; // día
  H?: number; // hora opcional
  M?: number; // minuto opcional
  S?: number; // segundo opcional
}
