import { ForbiddenException, Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { CalicataEntity } from '../calicatas/entities/calicata.entity';
import { PredioEntity } from '../predios/entities/predio.entity';
import { ProyectoEntity } from '../proyectos/entities/proyecto.entity';
import { UsuarioEntity } from '../usuarios/entities/usuario.entity';
import * as ExcelJS from 'exceljs';
import proj4 from 'proj4';
import JSZip from 'jszip';
import PDFDocument from 'pdfkit';

type CeldaFicha = [etiqueta: string, valor: string | number | null | undefined];

@Injectable()
export class ReportesService {
    
    constructor(
        @InjectRepository(ProyectoEntity)
        private readonly proyectoRepo: Repository<ProyectoEntity>,
        @InjectRepository(PredioEntity)
        private readonly predioRepo: Repository<PredioEntity>,
        @InjectRepository(CalicataEntity)
        private readonly calicataRepo: Repository<CalicataEntity>,
    ) {}

    //con esto validamos que el usuario Consultor solo pueda exportar a partir de sus propios proyectos
    private validarPropiedad(idUsuarioPropietario: string, user: UsuarioEntity) {
        if (
        user.rol.nombre_rol === 'Consultor' &&
        idUsuarioPropietario !== user.id_usuario
        ) {
        throw new ForbiddenException(
            'No tienes permiso para exportar este recurso',
        );
        }
    }
    //variables privadas para diseños estilizados
    private estilizarHojasExcel(wb: ExcelJS.Workbook) {
        wb.eachSheet((sheet) => {
        const headerRow = sheet.getRow(1);
        headerRow.font = { bold: true, color: { argb: 'FFFFFFFF' } };
        headerRow.fill = {
            type: 'pattern',
            pattern: 'solid',
            fgColor: { argb: 'FF2E5B3E' },
        };
        sheet.columns.forEach((col) => {
            let maxLen = 14;
            col.eachCell?.({ includeEmpty: true }, (cell) => {
            const len = cell.value ? cell.value.toString().length + 4 : 14;
            if (len > maxLen) maxLen = Math.min(len, 45);
            });
            col.width = maxLen;
        });
        });
    }
    //variable privada diseño pdf
    private verificarSaltoPagina(doc: PDFKit.PDFDocument, altoNecesario: number) {
        if (doc.y + altoNecesario > doc.page.height - 45) {
        doc.addPage();
        }
    }

    private dibujarTituloSeccion(
        doc: PDFKit.PDFDocument,
        texto: string,
        colorFondo = '#2e5b3e',
    ) {
        this.verificarSaltoPagina(doc, 30);
        const x = 35;
        const width = doc.page.width - 70;
        const y = doc.y;

        doc.rect(x, y, width, 20).fill(colorFondo);
        doc
        .fillColor('#ffffff')
        .font('Helvetica-Bold')
        .fontSize(9.5)
        .text(texto, x + 8, y + 5, { width: width - 16 });
        doc.fillColor('#1f2933');
        doc.y = y + 22;
    }
    // variable privada para diseño pdf
    private dibujarGrilla(
        doc: PDFKit.PDFDocument,
        filas: CeldaFicha[][],
        columnas = 4,
    ) {
        const startX = 35;
        const totalWidth = doc.page.width - 70;
        const colWidth = totalWidth / columnas;
        const rowHeight = 26;

        for (const fila of filas) {
        this.verificarSaltoPagina(doc, rowHeight + 4);
        const y = doc.y;

        for (let i = 0; i < columnas; i++) {
            const cellX = startX + i * colWidth;
            const celda = fila[i];

            doc
            .rect(cellX, y, colWidth, rowHeight)
            .strokeColor('#cbd5e1')
            .lineWidth(0.6)
            .stroke();

            if (celda) {
            const [etiqueta, rawValor] = celda;
            const valor =
                rawValor !== null && rawValor !== undefined && rawValor !== ''
                ? String(rawValor)
                : '-';

            doc
                .font('Helvetica-Bold')
                .fontSize(6.8)
                .fillColor('#475569')
                .text(etiqueta, cellX + 4, y + 3, {
                width: colWidth - 8,
                height: 9,
                ellipsis: true,
                });

            doc
                .font('Helvetica')
                .fontSize(8)
                .fillColor('#0f172a')
                .text(valor, cellX + 4, y + 13, {
                width: colWidth - 8,
                height: 11,
                ellipsis: true,
                });
            }
        }
        doc.y = y + rowHeight;
        }
        doc.moveDown(0.4);
    }
    //variable privada para diseño pdf
    private dibujarBloqueCalicata(doc: PDFKit.PDFDocument, c: CalicataEntity) {
        this.dibujarTituloSeccion(
        doc,
        `CALICATA N° ${c.numero_calicata} — IDENTIFICACIÓN Y GEORREFERENCIACIÓN`,
        );

        this.dibujarGrilla(
        doc,
        [
            [
            ['N° Calicata', c.numero_calicata],
            ['UTM Este (m)', c.utm_este],
            ['UTM Norte (m)', c.utm_norte],
            ['Huso / Datum', `${c.huso_geografico} (${c.datum})`],
            ],
            [
            ['Precisión GPS', `${c.precision_gps} m`],
            ['Fecha / Hora', new Date(c.fecha_hora).toLocaleString('es-CL')],
            [
                'Pendiente',
                `${c.pendiente_tipo ?? '-'} (${c.pendiente_valor ?? '-'}%)`,
            ],
            [
                'CUS / Prof. Efectiva',
                `${c.cus ?? '-'} / ${c.profundidad_efectiva ?? '-'} cm`,
            ],
            ],
        ],
        4,
        );

        const horizontes = [...(c.horizontes ?? [])].sort(
        (a, b) => a.numero_horizonte - b.numero_horizonte,
        );

        if (!horizontes.length) {
        doc
            .font('Helvetica-Oblique')
            .fontSize(8.5)
            .fillColor('#64748b')
            .text('Sin horizontes registrados.', 35);
        doc.moveDown(0.5);
        } else {
        for (const h of horizontes) {
            this.dibujarTituloSeccion(
            doc,
            `HORIZONTE N° ${h.numero_horizonte} (${h.profundidad_desde} - ${h.profundidad_hasta} cm)`,
            '#475569',
            );

            this.dibujarGrilla(
            doc,
            [
                [
                ['Prof. Desde (cm)', h.profundidad_desde],
                ['Prof. Hasta (cm)', h.profundidad_hasta],
                ['Color (Munsell)', h.color],
                ['Textura', h.textura],
                ],
                [
                ['Límite Claridad', h.limites_claridad],
                ['Límite Forma', h.limites_forma],
                ['Poros Tipo', h.poros_tipo],
                ['Poros Abundancia', h.poros_abundancia],
                ],
                [
                ['Raíces Cantidad', h.raices_cantidad],
                ['Raíces Tamaño', h.raices_tamanio],
                ['Estructura Tipo', h.estructura_tipo],
                ['Estructura Clase', h.estructura_clase],
                ],
                [
                ['Estructura Grado', h.estructura_grado],
                ['Consist. Seco', h.consis_seco],
                ['Consist. Húmedo', h.consis_humedo],
                ['Plasticidad (Mojado)', h.consis_mojado_plast],
                ],
                [
                ['Adhesividad (Mojado)', h.consis_mojado_adhe],
                ['Moteados Presencia', h.moteados_presencia],
                ['Moteados Cantidad', h.moteados_cantidad],
                ['Moteados Tamaño', h.moteados_tamanio],
                ],
                [
                ['Moteados Color', h.moteados_color],
                ['Concreciones Pres.', h.concreciones_presencia],
                ['Concreciones Cant.', h.concreciones_cantidad],
                ['Concreciones Tam.', h.concreciones_tamanio],
                ],
            ],
            4,
            );

            this.verificarSaltoPagina(doc, 32);
            const obsY = doc.y - 4;
            const obsWidth = doc.page.width - 70;
            doc
            .rect(35, obsY, obsWidth, 24)
            .strokeColor('#cbd5e1')
            .lineWidth(0.6)
            .stroke();
            doc
            .font('Helvetica-Bold')
            .fontSize(6.8)
            .fillColor('#475569')
            .text('Observaciones', 39, obsY + 3);
            doc
            .font('Helvetica')
            .fontSize(8)
            .fillColor('#0f172a')
            .text(h.observaciones || 'Sin observaciones.', 39, obsY + 12, {
                width: obsWidth - 8,
                ellipsis: true,
            });
            doc.y = obsY + 28;
        }
        }

        this.dibujarTituloSeccion(doc, 'MUESTRAS DE LABORATORIO', '#334155');
        if (c.muestras?.length) {
        this.dibujarGrilla(
            doc,
            c.muestras.map((m) => [
            ['Etiqueta Laboratorio', m.etiqueta_lab],
            ['Tipo de Muestra', m.tipo_muestra],
            ]),
            2,
        );
        } else {
        doc
            .font('Helvetica-Oblique')
            .fontSize(8.5)
            .fillColor('#64748b')
            .text('Sin muestras registradas.', 35);
        doc.moveDown(0.5);
        }

        const fotos = [...(c.fotografias ?? [])].sort(
        (a, b) => a.numero_foto - b.numero_foto,
        );
        this.dibujarTituloSeccion(
        doc,
        `REGISTRO FOTOGRÁFICO (${fotos.length} fotos)`,
        '#334155',
        );
        if (fotos.length) {
        for (const f of fotos) {
            this.verificarSaltoPagina(doc, 24);
            doc
            .font('Helvetica-Bold')
            .fontSize(8.5)
            .fillColor('#0f172a')
            .text(
                `• Foto N° ${f.numero_foto}: ${f.descripcion_foto || 'Sin descripción'}`,
                38,
            );
            doc
            .font('Helvetica')
            .fontSize(7.8)
            .fillColor('#1d4ed8')
            .text(`  ${f.url_foto}`, 44, doc.y, {
                link: f.url_foto,
                underline: true,
            });
            doc.fillColor('#0f172a').moveDown(0.25);
        }
        } else {
        doc
            .font('Helvetica-Oblique')
            .fontSize(8.5)
            .fillColor('#64748b')
            .text('Sin fotografías registradas.', 35);
        }
        doc.moveDown(0.8);
    }
    //excel proyecto
    async generarExcelProyecto(
        id_proyecto: string,
        user: UsuarioEntity,
    ): Promise<Buffer> {
        const proyecto = await this.proyectoRepo.findOne({
        where: { id_proyecto },
        relations: {
            usuario: true,
            predios: {
            calicatas: { horizontes: true, muestras: true, fotografias: true },
            },
        },
        });
        if (!proyecto) throw new NotFoundException('Proyecto no encontrado');
        this.validarPropiedad(proyecto.id_usuario, user);

        const wb = new ExcelJS.Workbook();

        const wsProy = wb.addWorksheet('Proyecto');
        wsProy.addRow([
        'ID Proyecto',
        'Nombre',
        'Inicio',
        'Fin Estimada',
        'Consultor',
        ]);
        wsProy.addRow([
        proyecto.id_proyecto,
        proyecto.nombre_proyecto,
        proyecto.fecha_inicio_proyecto,
        proyecto.fecha_finalizacion_estimada,
        proyecto.usuario?.nombre_usuario ?? '',
        ]);

        const wsPredios = wb.addWorksheet('Predios');
        wsPredios.addRow(['ID Predio', 'Nombre Predio', 'Fecha Terreno']);

        const wsCalicatas = wb.addWorksheet('Calicatas');
        wsCalicatas.addRow([
        'Predio',
        'N° Calicata',
        'UTM Este',
        'UTM Norte',
        'Huso',
        'Datum',
        'Precisión GPS',
        'Fecha/Hora',
        'Tipo Pendiente',
        'Pendiente (%)',
        'CUS',
        'Prof. Efectiva (cm)',
        ]);

        const wsHorizontes = wb.addWorksheet('Horizontes');
        wsHorizontes.addRow([
        'Predio',
        'N° Calicata',
        'N° Horizonte',
        'Desde (cm)',
        'Hasta (cm)',
        'Color',
        'Textura',
        'Estructura Tipo',
        'Estructura Clase',
        'Estructura Grado',
        'Observaciones',
        ]);

        const wsMuestras = wb.addWorksheet('Muestras');
        wsMuestras.addRow([
        'Predio',
        'N° Calicata',
        'Tipo Muestra',
        'Etiqueta Lab',
        ]);

        const wsFotos = wb.addWorksheet('Fotografías');
        wsFotos.addRow([
        'Predio',
        'N° Calicata',
        'N° Foto',
        'Descripción',
        'URL Foto',
        ]);

        for (const p of proyecto.predios ?? []) {
        wsPredios.addRow([p.id_predio, p.nombre_predio, p.fecha_terreno]);
        for (const c of p.calicatas ?? []) {
            wsCalicatas.addRow([
            p.nombre_predio,
            c.numero_calicata,
            c.utm_este,
            c.utm_norte,
            c.huso_geografico,
            c.datum,
            c.precision_gps,
            c.fecha_hora,
            c.pendiente_tipo ?? '',
            c.pendiente_valor ?? '',
            c.cus ?? '',
            c.profundidad_efectiva ?? '',
            ]);
            for (const h of c.horizontes ?? []) {
            wsHorizontes.addRow([
                p.nombre_predio,
                c.numero_calicata,
                h.numero_horizonte,
                h.profundidad_desde,
                h.profundidad_hasta,
                h.color ?? '',
                h.textura ?? '',
                h.estructura_tipo ?? '',
                h.estructura_clase ?? '',
                h.estructura_grado ?? '',
                h.observaciones ?? '',
            ]);
            }
            for (const m of c.muestras ?? []) {
            wsMuestras.addRow([
                p.nombre_predio,
                c.numero_calicata,
                m.tipo_muestra,
                m.etiqueta_lab,
            ]);
            }
            for (const f of c.fotografias ?? []) {
            wsFotos.addRow([
                p.nombre_predio,
                c.numero_calicata,
                f.numero_foto,
                f.descripcion_foto ?? '',
                f.url_foto,
            ]);
            }
        }
        }

        const arrayBuffer = await wb.xlsx.writeBuffer();
        return Buffer.from(arrayBuffer);
    }
    //kmz de calicatas del predio
    async generarKmzPredio(
        id_predio: string,
        user: UsuarioEntity,
    ): Promise<Buffer> {
        const predio = await this.predioRepo.findOne({
        where: { id_predio },
        relations: { proyecto: true, calicatas: true },
        });
        if (!predio) throw new NotFoundException('Predio no encontrado');
        this.validarPropiedad(predio.proyecto.id_usuario, user);

        const placemarks = (predio.calicatas ?? [])
        .map((c) => {
            // Extraer número de huso (ej. "18H" o "19S" -> 18 o 19)
            const zona = parseInt(c.huso_geografico, 10) || 19;
            const utmProj = `+proj=utm +zone=${zona} +south +datum=WGS84 +units=m +no_defs`;
            const [lon, lat] = proj4(utmProj, 'WGS84', [
            Number(c.utm_este),
            Number(c.utm_norte),
            ]);

            return `
            <Placemark>
            <name>Calicata ${c.numero_calicata}</name>
            <description><![CDATA[
                <b>Predio:</b> ${predio.nombre_predio}<br/>
                <b>UTM:</b> ${c.utm_este}E, ${c.utm_norte}N (${c.huso_geografico})<br/>
                <b>CUS:</b> ${c.cus ?? 'N/A'}<br/>
                <b>Profundidad Efectiva:</b> ${c.profundidad_efectiva ?? 'N/A'} cm
            ]]></description>
            <Point>
                <coordinates>${lon},${lat},0</coordinates>
            </Point>
            </Placemark>`;
        })
        .join('\n');

        const kmlContent = `<?xml version="1.0" encoding="UTF-8"?>
        <kml xmlns="http://opengis.net">
        <Document>
            <name>Calicatas - ${predio.nombre_predio}</name>
            ${placemarks}
        </Document>
        </kml>`;

        const zip = new JSZip();
        zip.file('doc.kml', kmlContent);
        return zip.generateAsync({ type: 'nodebuffer' });
    }
    //excel calicata
    async generarExcelCalicata( id_calicata: string, user: UsuarioEntity): Promise<Buffer> {
        const calicata = await this.calicataRepo.findOne({
        where: { id_calicata },
        relations: {
            predio: { proyecto: true },
            horizontes: true,
            muestras: true,
            fotografias: true,
        },
        });
        if (!calicata) throw new NotFoundException('Calicata no encontrada');
        this.validarPropiedad(calicata.predio.proyecto.id_usuario, user);

        const wb = new ExcelJS.Workbook();

        const wsGeneral = wb.addWorksheet('General');
        wsGeneral.addRow([
        'Proyecto',
        'Predio',
        'N° Calicata',
        'UTM Este',
        'UTM Norte',
        'Huso',
        'Datum',
        'Precisión GPS',
        'Fecha/Hora',
        'Tipo Pendiente',
        'Pendiente (%)',
        'CUS',
        'Prof. Efectiva (cm)',
        'N° Fotos',
        ]);
        wsGeneral.addRow([
        calicata.predio.proyecto.nombre_proyecto,
        calicata.predio.nombre_predio,
        calicata.numero_calicata,
        calicata.utm_este,
        calicata.utm_norte,
        calicata.huso_geografico,
        calicata.datum,
        calicata.precision_gps,
        calicata.fecha_hora,
        calicata.pendiente_tipo ?? '',
        calicata.pendiente_valor ?? '',
        calicata.cus ?? '',
        calicata.profundidad_efectiva ?? '',
        calicata.fotografias?.length ?? 0,
        ]);

        const wsHorizontes = wb.addWorksheet('Horizontes');
        wsHorizontes.addRow([
        'N° Horizonte',
        'Desde (cm)',
        'Hasta (cm)',
        'Color',
        'Límite Claridad',
        'Límite Forma',
        'Poros Tipo',
        'Poros Abundancia',
        'Raíces Cantidad',
        'Raíces Tamaño',
        'Estructura Tipo',
        'Estructura Clase',
        'Estructura Grado',
        'Consis. Seco',
        'Consis. Húmedo',
        'Plasticidad',
        'Adhesividad',
        'Textura',
        'Moteados Presencia',
        'Moteados Cantidad',
        'Moteados Tamaño',
        'Moteados Color',
        'Concreciones Presencia',
        'Concreciones Cantidad',
        'Concreciones Tamaño',
        'Observaciones',
        ]);
        for (const h of calicata.horizontes ?? []) {
        wsHorizontes.addRow([
            h.numero_horizonte,
            h.profundidad_desde,
            h.profundidad_hasta,
            h.color ?? '',
            h.limites_claridad ?? '',
            h.limites_forma ?? '',
            h.poros_tipo ?? '',
            h.poros_abundancia ?? '',
            h.raices_cantidad ?? '',
            h.raices_tamanio ?? '',
            h.estructura_tipo ?? '',
            h.estructura_clase ?? '',
            h.estructura_grado ?? '',
            h.consis_seco ?? '',
            h.consis_humedo ?? '',
            h.consis_mojado_plast ?? '',
            h.consis_mojado_adhe ?? '',
            h.textura ?? '',
            h.moteados_presencia ?? '',
            h.moteados_cantidad ?? '',
            h.moteados_tamanio ?? '',
            h.moteados_color ?? '',
            h.concreciones_presencia ?? '',
            h.concreciones_cantidad ?? '',
            h.concreciones_tamanio ?? '',
            h.observaciones ?? '',
        ]);
        }

        const wsMuestras = wb.addWorksheet('Muestras');
        wsMuestras.addRow(['Tipo Muestra', 'Etiqueta Lab']);
        for (const m of calicata.muestras ?? []) {
        wsMuestras.addRow([m.tipo_muestra, m.etiqueta_lab]);
        }

        const wsFotos = wb.addWorksheet('Fotografías');
        wsFotos.addRow(['N° Foto', 'Descripción', 'URL Foto']);
        for (const f of calicata.fotografias ?? []) {
        wsFotos.addRow([f.numero_foto, f.descripcion_foto ?? '', f.url_foto]);
        }

        const arrayBuffer = await wb.xlsx.writeBuffer();
        return Buffer.from(arrayBuffer);
    }
    //generación pdf proyecto
    async generarPdfProyecto(id_proyecto: string, user: UsuarioEntity): Promise<Buffer> {
        
        const proyecto = await this.proyectoRepo.findOne({
        where: { id_proyecto },
        relations: {
            usuario: true,
            predios: {
            calicatas: { horizontes: true, muestras: true, fotografias: true },
            },
        },
        });
        if (!proyecto) throw new NotFoundException('Proyecto no encontrado');
        if (
        user.rol.nombre_rol === 'Consultor' &&
        proyecto.id_usuario !== user.id_usuario
        ) {
        throw new ForbiddenException(
            'No tienes permiso para exportar este proyecto',
        );
        }

        return new Promise((resolve) => {
        const doc = new PDFDocument({ size: 'A4', margin: 35 });
        const chunks: Buffer[] = [];
        doc.on('data', (chunk) => chunks.push(chunk));
        doc.on('end', () => resolve(Buffer.concat(chunks)));

        const dibujarFila = (celdas: [string, any][], cols = 4) => {
            if (doc.y + 30 > doc.page.height - 40) doc.addPage();
            const y = doc.y;
            const w = (doc.page.width - 70) / cols;
            celdas.forEach(([label, val], idx) => {
            const x = 35 + idx * w;
            doc.rect(x, y, w, 25).strokeColor('#cbd5e1').lineWidth(0.5).stroke();
            doc
                .font('Helvetica-Bold')
                .fontSize(6.5)
                .fillColor('#475569')
                .text(label, x + 4, y + 3, { width: w - 8, ellipsis: true });
            doc
                .font('Helvetica')
                .fontSize(8)
                .fillColor('#0f172a')
                .text(val ? String(val) : '-', x + 4, y + 12, {
                width: w - 8,
                ellipsis: true,
                });
            });
            doc.y = y + 25;
        };

        const dibujarBanner = (titulo: string, bg = '#2e5b3e') => {
            if (doc.y + 25 > doc.page.height - 40) doc.addPage();
            const y = doc.y;
            doc.rect(35, y, doc.page.width - 70, 18).fill(bg);
            doc
            .fillColor('#ffffff')
            .font('Helvetica-Bold')
            .fontSize(9)
            .text(titulo, 42, y + 4);
            doc.y = y + 20;
        };

        dibujarBanner(
            `INFORME DE PROYECTO: ${proyecto.nombre_proyecto.toUpperCase()}`,
        );
        dibujarFila([
            ['Consultor', proyecto.usuario?.nombre_usuario],
            ['Fecha Inicio', proyecto.fecha_inicio_proyecto],
            ['Fin Estimada', proyecto.fecha_finalizacion_estimada],
            ['Total Predios', proyecto.predios?.length ?? 0],
        ]);
        doc.moveDown(0.5);

        for (const p of proyecto.predios ?? []) {
            dibujarBanner(
            `PREDIO: ${p.nombre_predio}  |  FECHA TERRENO: ${p.fecha_terreno}`,
            '#1e3a2f',
            );
            const calicatas = [...(p.calicatas ?? [])].sort(
            (a, b) => a.numero_calicata - b.numero_calicata,
            );

            for (const c of calicatas) {
            dibujarBanner(`CALICATA N° ${c.numero_calicata}`);
            dibujarFila([
                ['UTM Este', c.utm_este],
                ['UTM Norte', c.utm_norte],
                ['Huso / Datum', `${c.huso_geografico} (${c.datum})`],
                ['Precisión GPS', `${c.precision_gps} m`],
            ]);
            dibujarFila([
                ['Fecha / Hora', new Date(c.fecha_hora).toLocaleString('es-CL')],
                [
                'Pendiente',
                `${c.pendiente_tipo ?? '-'} (${c.pendiente_valor ?? '-'}%)`,
                ],
                ['CUS', c.cus],
                [
                'Prof. Efectiva',
                c.profundidad_efectiva ? `${c.profundidad_efectiva} cm` : '-',
                ],
            ]);
            doc.moveDown(0.3);

            const horizontes = [...(c.horizontes ?? [])].sort(
                (a, b) => a.numero_horizonte - b.numero_horizonte,
            );
            for (const h of horizontes) {
                dibujarBanner(
                `HORIZONTE N° ${h.numero_horizonte} (${h.profundidad_desde} - ${h.profundidad_hasta} cm)`,
                '#475569',
                );
                dibujarFila([
                ['Desde (cm)', h.profundidad_desde],
                ['Hasta (cm)', h.profundidad_hasta],
                ['Color', h.color],
                ['Textura', h.textura],
                ]);
                dibujarFila([
                ['Límite Claridad', h.limites_claridad],
                ['Límite Forma', h.limites_forma],
                ['Poros Tipo', h.poros_tipo],
                ['Poros Abund.', h.poros_abundancia],
                ]);
                dibujarFila([
                ['Raíces Cant.', h.raices_cantidad],
                ['Raíces Tam.', h.raices_tamanio],
                ['Estruc. Tipo', h.estructura_tipo],
                ['Estruc. Clase', h.estructura_clase],
                ]);
                dibujarFila([
                ['Estruc. Grado', h.estructura_grado],
                ['Consis. Seco', h.consis_seco],
                ['Consis. Húmedo', h.consis_humedo],
                ['Plasticidad', h.consis_mojado_plast],
                ]);
                dibujarFila([
                ['Adhesividad', h.consis_mojado_adhe],
                ['Moteados Pres.', h.moteados_presencia],
                ['Moteados Cant.', h.moteados_cantidad],
                ['Moteados Tam.', h.moteados_tamanio],
                ]);
                dibujarFila([
                ['Moteados Color', h.moteados_color],
                ['Concrec. Pres.', h.concreciones_presencia],
                ['Concrec. Cant.', h.concreciones_cantidad],
                ['Concrec. Tam.', h.concreciones_tamanio],
                ]);
                dibujarFila(
                [['Observaciones', h.observaciones || 'Sin observaciones']],
                1,
                );
                doc.moveDown(0.3);
            }

            dibujarBanner('MUESTRAS Y REGISTRO FOTOGRÁFICO', '#334155');
            for (const m of c.muestras ?? []) {
                doc
                .font('Helvetica')
                .fontSize(8.5)
                .fillColor('#0f172a')
                .text(`• Muestra [${m.etiqueta_lab}]: ${m.tipo_muestra}`, 38);
            }
            for (const f of c.fotografias ?? []) {
                doc
                .font('Helvetica')
                .fontSize(8.5)
                .fillColor('#0f172a')
                .text(
                    `• Foto N° ${f.numero_foto} (${f.descripcion_foto ?? 'Sin desc.'}): ${f.url_foto}`,
                    38,
                );
            }
            doc.moveDown(0.6);
            }
        }

        doc.end();
        });
    }
    //genera pdf calicata
    async generarPdfCalicata(id_calicata: string, user: UsuarioEntity): Promise<Buffer> {
        const calicata = await this.calicataRepo.findOne({
        where: { id_calicata },
        relations: {
            predio: { proyecto: true },
            horizontes: true,
            muestras: true,
            fotografias: true,
        },
        });
        if (!calicata) throw new NotFoundException('Calicata no encontrada');
        if (
        user.rol.nombre_rol === 'Consultor' &&
        calicata.predio.proyecto.id_usuario !== user.id_usuario
        ) {
        throw new ForbiddenException(
            'No tienes permiso para exportar esta calicata',
        );
        }

        return new Promise((resolve) => {
        const doc = new PDFDocument({ size: 'A4', margin: 35 });
        const chunks: Buffer[] = [];
        doc.on('data', (chunk) => chunks.push(chunk));
        doc.on('end', () => resolve(Buffer.concat(chunks)));

        const dibujarFila = (celdas: [string, any][], cols = 4) => {
            if (doc.y + 30 > doc.page.height - 40) doc.addPage();
            const y = doc.y;
            const w = (doc.page.width - 70) / cols;
            celdas.forEach(([label, val], idx) => {
            const x = 35 + idx * w;
            doc.rect(x, y, w, 25).strokeColor('#cbd5e1').lineWidth(0.5).stroke();
            doc
                .font('Helvetica-Bold')
                .fontSize(6.5)
                .fillColor('#475569')
                .text(label, x + 4, y + 3, { width: w - 8, ellipsis: true });
            doc
                .font('Helvetica')
                .fontSize(8)
                .fillColor('#0f172a')
                .text(val ? String(val) : '-', x + 4, y + 12, {
                width: w - 8,
                ellipsis: true,
                });
            });
            doc.y = y + 25;
        };

        const dibujarBanner = (titulo: string, bg = '#2e5b3e') => {
            if (doc.y + 25 > doc.page.height - 40) doc.addPage();
            const y = doc.y;
            doc.rect(35, y, doc.page.width - 70, 18).fill(bg);
            doc
            .fillColor('#ffffff')
            .font('Helvetica-Bold')
            .fontSize(9)
            .text(titulo, 42, y + 4);
            doc.y = y + 20;
        };

        dibujarBanner(`FICHA TÉCNICA — CALICATA N° ${calicata.numero_calicata}`);
        dibujarFila([
            ['Proyecto', calicata.predio.proyecto.nombre_proyecto],
            ['Predio', calicata.predio.nombre_predio],
            ['UTM Este / Norte', `${calicata.utm_este}E / ${calicata.utm_norte}N`],
            ['Huso / Datum', `${calicata.huso_geografico} (${calicata.datum})`],
        ]);
        dibujarFila([
            ['Precisión GPS', `${calicata.precision_gps} m`],
            ['Fecha / Hora', new Date(calicata.fecha_hora).toLocaleString('es-CL')],
            [
            'Pendiente',
            `${calicata.pendiente_tipo ?? '-'} (${calicata.pendiente_valor ?? '-'}%)`,
            ],
            [
            'CUS / Prof. Efectiva',
            `${calicata.cus ?? '-'} / ${calicata.profundidad_efectiva ?? '-'} cm`,
            ],
        ]);
        doc.moveDown(0.4);

        const horizontes = [...(calicata.horizontes ?? [])].sort(
            (a, b) => a.numero_horizonte - b.numero_horizonte,
        );

        for (const h of horizontes) {
            dibujarBanner(
            `HORIZONTE N° ${h.numero_horizonte} (${h.profundidad_desde} - ${h.profundidad_hasta} cm)`,
            '#475569',
            );
            dibujarFila([
            ['Desde (cm)', h.profundidad_desde],
            ['Hasta (cm)', h.profundidad_hasta],
            ['Color', h.color],
            ['Textura', h.textura],
            ]);
            dibujarFila([
            ['Límite Claridad', h.limites_claridad],
            ['Límite Forma', h.limites_forma],
            ['Poros Tipo', h.poros_tipo],
            ['Poros Abund.', h.poros_abundancia],
            ]);
            dibujarFila([
            ['Raíces Cant.', h.raices_cantidad],
            ['Raíces Tam.', h.raices_tamanio],
            ['Estruc. Tipo', h.estructura_tipo],
            ['Estruc. Clase', h.estructura_clase],
            ]);
            dibujarFila([
            ['Estruc. Grado', h.estructura_grado],
            ['Consis. Seco', h.consis_seco],
            ['Consis. Húmedo', h.consis_humedo],
            ['Plasticidad', h.consis_mojado_plast],
            ]);
            dibujarFila([
            ['Adhesividad', h.consis_mojado_adhe],
            ['Moteados Pres.', h.moteados_presencia],
            ['Moteados Cant.', h.moteados_cantidad],
            ['Moteados Tam.', h.moteados_tamanio],
            ]);
            dibujarFila([
            ['Moteados Color', h.moteados_color],
            ['Concrec. Pres.', h.concreciones_presencia],
            ['Concrec. Cant.', h.concreciones_cantidad],
            ['Concrec. Tam.', h.concreciones_tamanio],
            ]);
            dibujarFila(
            [['Observaciones', h.observaciones || 'Sin observaciones']],
            1,
            );
            doc.moveDown(0.3);
        }

        dibujarBanner('MUESTRAS Y REGISTRO FOTOGRÁFICO', '#334155');
        for (const m of calicata.muestras ?? []) {
            doc
            .font('Helvetica')
            .fontSize(8.5)
            .fillColor('#0f172a')
            .text(`• Muestra [${m.etiqueta_lab}]: ${m.tipo_muestra}`, 38);
        }
        for (const f of calicata.fotografias ?? []) {
            doc
            .font('Helvetica')
            .fontSize(8.5)
            .fillColor('#0f172a')
            .text(
                `• Foto N° ${f.numero_foto} (${f.descripcion_foto ?? 'Sin desc.'}): ${f.url_foto}`,
                38,
            );
        }

        doc.end();
        });
    }
}


