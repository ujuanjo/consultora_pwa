import { Injectable, inject, signal } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { firstValueFrom } from 'rxjs';
import { DbService } from './db.service';
import { environment } from '../../../environments/environment';
import { Calicata, Catalogo, Fotografia, Horizonte, Muestra, Predio, Proyecto, } from '../models';

export type EndpointSincronizable =
    | 'proyectos'
    | 'predios'
    | 'calicatas'
    | 'horizontes'
    | 'muestras'
    | 'fotografias';

@Injectable({providedIn: 'root'})
    
export class SyncService {
    
    private http = inject(HttpClient);
    private db = inject(DbService);

    enLinea = signal<boolean>(navigator.onLine);
    sincronizando = signal<boolean>(false);
    pendientesCount = signal<number>(0);

    constructor() {
        window.addEventListener('online', () => {
            this.enLinea.set(true);
            this.sincronizarPendientes();
        });

        window.addEventListener('offline', () => {
            this.enLinea.set(false);
        });

        this.actualizarContadorPendientes();
    }

    async actualizarContadorPendientes(): Promise<number> {
        const [elim, proy, pred, cal, calEdit, hor, horEdit, mue, fot] =
            await Promise.all([
                this.db.eliminaciones_pendientes.count(),
                this.db.proyectos.where('sincronizado').equals(0).count(),
                this.db.predios.where('sincronizado').equals(0).count(),
                this.db.calicatas.where('sincronizado').equals(0).count(),
                this.db.calicatas.where('editado_offline').equals(1).count(),
                this.db.horizontes.where('sincronizado').equals(0).count(),
                this.db.horizontes.where('editado_offline').equals(1).count(),
                this.db.muestras.where('sincronizado').equals(0).count(),
                this.db.fotografias.where('sincronizado').equals(0).count(),
            ]);

        const total =
            elim + proy + pred + cal + calEdit + hor + horEdit + mue + fot;
        this.pendientesCount.set(total);
        return total;
    }

    async registrarEliminacion(
        endpoint: EndpointSincronizable,
        id_registro: string,
        yaSincronizado?: 0 | 1,
    ): Promise<void> {
        if (yaSincronizado === 1) {
            await this.db.eliminaciones_pendientes.add({ endpoint, id_registro });
            await this.actualizarContadorPendientes();
            if (navigator.onLine) {
                this.sincronizarPendientes();
            }
        } else {
            await this.actualizarContadorPendientes();
        }
    }

    private limpiarPayload<T extends Record<string, any>>(obj: T): Partial<T> {
        const omitir = new Set([
            'sincronizado',
            'editado_offline',
            'archivo_local',
            'predios',
            'calicatas',
            'horizontes',
            'muestras',
            'fotografias',
            'usuario',
        ]);

        const limpio: Record<string, any> = {};
        for (const [key, value] of Object.entries(obj)) {
            if (omitir.has(key)) continue;
            if (value !== null && value !== undefined && value !== '') {
                limpio[key] = value;
            }
        }
        return limpio as Partial<T>;
    }

    async sincronizarPendientes(): Promise<void> {
        if (!navigator.onLine || this.sincronizando()) return;

        this.sincronizando.set(true);
        try {
            // 0. Eliminaciones pendientes (DELETE)
            const eliminaciones = await this.db.eliminaciones_pendientes.toArray();
            for (const el of eliminaciones) {
                try {
                    await firstValueFrom(
                        this.http.delete(
                            `${environment.apiUrl}/${el.endpoint}/${el.id_registro}`,
                        ),
                    );
                } catch (err: any) {
                    if (err?.status !== 404) throw err;
                }
                if (el.id !== undefined) {
                    await this.db.eliminaciones_pendientes.delete(el.id);
                }
            }

            // 1. Proyectos nuevos (POST)
            const proyectosPend = await this.db.proyectos
                .where('sincronizado')
                .equals(0)
                .toArray();
            for (const p of proyectosPend) {
                try {
                    await firstValueFrom(
                        this.http.post(
                            `${environment.apiUrl}/proyectos`,
                            this.limpiarPayload(p),
                        ),
                    );
                } catch (err: any) {
                    if (err?.status !== 409) throw err;
                }
                await this.db.proyectos.update(p.id_proyecto, { sincronizado: 1 });
            }

            // 2. Predios nuevos (POST)
            const prediosPend = await this.db.predios
                .where('sincronizado')
                .equals(0)
                .toArray();
            for (const pr of prediosPend) {
                try {
                    await firstValueFrom(
                        this.http.post(
                            `${environment.apiUrl}/predios`,
                            this.limpiarPayload(pr),
                        ),
                    );
                } catch (err: any) {
                    if (err?.status !== 409) throw err;
                }
                await this.db.predios.update(pr.id_predio, { sincronizado: 1 });
            }

            // 3. Calicatas nuevas (POST) y editadas offline (PATCH)
            const calicatasPend = await this.db.calicatas
                .where('sincronizado')
                .equals(0)
                .toArray();
            for (const c of calicatasPend) {
                const body = {
                    ...this.limpiarPayload(c),
                    utm_este: Number(c.utm_este),
                    utm_norte: Number(c.utm_norte),
                    precision_gps: Number(c.precision_gps),
                    pendiente_valor:
                        c.pendiente_valor != null ? Number(c.pendiente_valor) : undefined,
                    profundidad_efectiva:
                        c.profundidad_efectiva != null
                            ? Number(c.profundidad_efectiva)
                            : undefined,
                };
                try {
                    await firstValueFrom(
                        this.http.post(`${environment.apiUrl}/calicatas`, body),
                    );
                } catch (err: any) {
                    if (err?.status !== 409) throw err;
                }
                await this.db.calicatas.update(c.id_calicata, {
                    sincronizado: 1,
                    editado_offline: 0,
                });
            }

            const calicatasEdit = await this.db.calicatas
                .where('editado_offline')
                .equals(1)
                .filter((c) => c.sincronizado === 1)
                .toArray();
            for (const c of calicatasEdit) {
                const body = {
                    ...this.limpiarPayload(c),
                    utm_este: Number(c.utm_este),
                    utm_norte: Number(c.utm_norte),
                    precision_gps: Number(c.precision_gps),
                    pendiente_valor:
                        c.pendiente_valor != null ? Number(c.pendiente_valor) : undefined,
                    profundidad_efectiva:
                        c.profundidad_efectiva != null
                            ? Number(c.profundidad_efectiva)
                            : undefined,
                };
                delete (body as any).id_calicata;
                delete (body as any).id_predio;
                await firstValueFrom(
                    this.http.patch(
                        `${environment.apiUrl}/calicatas/${c.id_calicata}`,
                        body,
                    ),
                );
                await this.db.calicatas.update(c.id_calicata, { editado_offline: 0 });
            }

            // 4. Horizontes nuevos (POST) y editados offline (PATCH)
            const horizontesPend = await this.db.horizontes
                .where('sincronizado')
                .equals(0)
                .toArray();
            for (const h of horizontesPend) {
                try {
                    await firstValueFrom(
                        this.http.post(
                            `${environment.apiUrl}/horizontes`,
                            this.limpiarPayload(h),
                        ),
                    );
                } catch (err: any) {
                    if (err?.status !== 409) throw err;
                }
                await this.db.horizontes.update(h.id_horizonte, {
                    sincronizado: 1,
                    editado_offline: 0,
                });
            }

            const horizontesEdit = await this.db.horizontes
                .where('editado_offline')
                .equals(1)
                .filter((h) => h.sincronizado === 1)
                .toArray();
            for (const h of horizontesEdit) {
                const body = this.limpiarPayload(h);
                delete (body as any).id_horizonte;
                delete (body as any).id_calicata;
                await firstValueFrom(
                    this.http.patch(
                        `${environment.apiUrl}/horizontes/${h.id_horizonte}`,
                        body,
                    ),
                );
                await this.db.horizontes.update(h.id_horizonte, { editado_offline: 0 });
            }

            // 5. Muestras nuevas (POST)
            const muestrasPend = await this.db.muestras
                .where('sincronizado')
                .equals(0)
                .toArray();
            for (const m of muestrasPend) {
                try {
                    await firstValueFrom(
                        this.http.post(
                            `${environment.apiUrl}/muestras`,
                            this.limpiarPayload(m),
                        ),
                    );
                } catch (err: any) {
                    if (err?.status !== 409) throw err;
                }
                await this.db.muestras.update(m.id_muestra, { sincronizado: 1 });
            }

            // 6. Fotografías nuevas (FormData -> Supabase Storage)
            const fotosPend = await this.db.fotografias
                .where('sincronizado')
                .equals(0)
                .toArray();
            for (const f of fotosPend) {
                if (!f.archivo_local) continue;
                const formData = new FormData();
                formData.append('id_foto', f.id_foto);
                formData.append('numero_foto', String(f.numero_foto));
                formData.append('id_calicata', f.id_calicata);
                if (f.descripcion_foto) {
                    formData.append('descripcion_foto', f.descripcion_foto);
                }
                formData.append('file', f.archivo_local, `${f.id_foto}.jpg`);

                const subida = await firstValueFrom(
                    this.http.post<Fotografia>(
                        `${environment.apiUrl}/fotografias`,
                        formData,
                    ),
                );
                await this.db.fotografias.update(f.id_foto, {
                    url_foto: subida.url_foto,
                    archivo_local: undefined,
                    sincronizado: 1,
                });
            }
        } finally {
            this.sincronizando.set(false);
            await this.actualizarContadorPendientes();
        }
    }

    async descargarDatosConsultor(): Promise<void> {
        if (!navigator.onLine) return;

        await this.sincronizarPendientes();

        const [catalogos, proyectos] = await Promise.all([
            firstValueFrom(
                this.http.get<Catalogo[]>(`${environment.apiUrl}/catalogos`),
            ),
            firstValueFrom(
                this.http.get<Proyecto[]>(`${environment.apiUrl}/proyectos`),
            ),
        ]);

        if (catalogos?.length) {
            await this.db.catalogos.bulkPut(catalogos);
        }

        for (const proy of proyectos ?? []) {
            await this.db.proyectos.put({ ...proy, sincronizado: 1 });

            const predios = await firstValueFrom(
                this.http.get<Predio[]>(
                    `${environment.apiUrl}/predios/proyecto/${proy.id_proyecto}`,
                ),
            );

            for (const pred of predios ?? []) {
                await this.db.predios.put({ ...pred, sincronizado: 1 });

                const calicatas = await firstValueFrom(
                    this.http.get<Calicata[]>(
                        `${environment.apiUrl}/calicatas/predio/${pred.id_predio}`,
                    ),
                );

                for (const cal of calicatas ?? []) {
                    await this.db.calicatas.put({
                        ...cal,
                        sincronizado: 1,
                        editado_offline: 0,
                    });

                    const [horizontes, muestras, fotos] = await Promise.all([
                        firstValueFrom(
                            this.http.get<Horizonte[]>(
                                `${environment.apiUrl}/horizontes/calicata/${cal.id_calicata}`,
                            ),
                        ),
                        firstValueFrom(
                            this.http.get<Muestra[]>(
                                `${environment.apiUrl}/muestras/calicata/${cal.id_calicata}`,
                            ),
                        ),
                        firstValueFrom(
                            this.http.get<Fotografia[]>(
                                `${environment.apiUrl}/fotografias/calicata/${cal.id_calicata}`,
                            ),
                        ),
                    ]);

                    await this.db.horizontes.bulkPut(
                        (horizontes ?? []).map((h) => ({
                            ...h,
                            sincronizado: 1,
                            editado_offline: 0,
                        })),
                    );
                    await this.db.muestras.bulkPut(
                        (muestras ?? []).map((m) => ({ ...m, sincronizado: 1 })),
                    );
                    await this.db.fotografias.bulkPut(
                        (fotos ?? []).map((f) => ({ ...f, sincronizado: 1 })),
                    );
                }
            }
        }
    }
}
