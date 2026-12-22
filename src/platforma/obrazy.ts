// Przekodowanie zdjęcia do JPEG z pikseli (P-219 2A): własny moduł `oczko-obrazy` (ImageIO, ADR-0045) — piksele w pionie, bez EXIF/GPS źródła,
// praca z priorytetem użytkownika; plik w cache/OczkoObrazy usuwa wołający. Każdy błąd = odrzucona obietnica. Tylko iOS (moduł bez Androida).
// Druga kontrola metadanych w JS (`usunMetadaneJpeg`) robi kompozycja. Jakość 0,9 — kompromis rozmiaru i wyglądu zdjęcia robótki.
import { natywny as modul, type OczkoObrazyNatywny } from '../../modules/oczko-obrazy';

const JAKOSC = 0.9;
export async function przekodujDoJpeg(sciezka: string, natywny: OczkoObrazyNatywny | null = modul()): Promise<string> {
  if (!natywny) throw new Error('brak modułu OczkoObrazy');
  return natywny.przekodujDoJpeg(sciezka, JAKOSC);
}
