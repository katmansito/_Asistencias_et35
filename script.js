const KEY = 'et35-simple-v1';
const CLAVE_GESTION = '12345';
let db;
let demo;
let cursosDemo = [];
let nombresDemo = [];
let marcas = {};
let horas = {};
const $ = id => document.getElementById(id);

const nombresExoticos = [
    'Aarav', 'Althea', 'Amaru', 'Anouk', 'Azrael', 'Boreal', 'Cael', 'Cintia',
    'Darian', 'Eirene', 'Elian', 'Fayruz', 'Gael', 'Hanan', 'Iker', 'Inara',
    'Ixchel', 'Jareth', 'Kaled', 'Leira', 'Lir', 'Mael', 'Naia', 'Narek',
    'Oberon', 'Oria', 'Quirino', 'Soren', 'Tadeo', 'Zafir'
];

const apellidosExoticos = [
    'Abaroa', 'Borelli', 'Cazador', 'Delacroix', 'Echeverría', 'Fioravanti',
    'Galarza', 'Halphen', 'Iriarte', 'Jazmín', 'Kauffmann', 'Lautaro',
    'Miraval', 'Navarra', 'Oquendo', 'Peregrino', 'Quinteros', 'Rivadavia',
    'Santoro', 'Talamonti', 'Umbra', 'Valdovino', 'Waldemar', 'Ximénez',
    'Yáñez', 'Zabala', 'Astor', 'Beltrán', 'Corvalán', 'Dante'
];

async function cargarBaseDeDatos() {
    let base;

    try {
        const respuesta = await fetch('database.json');
        if (!respuesta.ok) throw new Error('No se pudo cargar database.json');
        base = await respuesta.json();
    } catch (error) {
        base = {
            cursos: ['1° A', '1° B', '2° A', '2° B', '3° A', '3° B', '4° A', '4° B', '5° A', '5° B', '6° A', '6° B'],
            nombres: ['Martina Gómez', 'Tomás Rodríguez', 'Lucía Fernández', 'Mateo González', 'Sofía Martínez', 'Benjamín López', 'Valentina Pérez', 'Sebastián García', 'Emma Fernández', 'Joaquín Díaz', 'Camila Romero', 'Thiago Silva', 'Mía Torres', 'Felipe Sánchez', 'Catalina Ruiz', 'Nicolás Álvarez', 'Isabella Castro', 'Agustín Flores', 'Antonella Molina', 'Santino Vargas', 'Julia Medina', 'Lautaro Herrera', 'Milagros Acuña', 'Bruno Navarro', 'Renata Ramos', 'Maximiliano Rojas', 'Emma Vega', 'Dante Morales', 'Paula Ortiz', 'Lucas Pereyra'],
            registros: [],
            t: .5,
            r: .5
        };
    }

    cursosDemo = base.cursos;
    nombresDemo = base.nombres;
    const alumnosDemo = generarAlumnosPorCurso(cursosDemo);
    demo = { cursos: cursosDemo, alumnos: alumnosDemo, registros: base.registros || [], t: base.t ?? .5, r: base.r ?? .5 };

    try {
        db = JSON.parse(localStorage.getItem(KEY)) || JSON.parse(JSON.stringify(demo));
    } catch (e) {
        db = JSON.parse(JSON.stringify(demo));
    }

    if (!Array.isArray(db.cursos)) db.cursos = [];
    const cursosExistentes = db.cursos.filter(c => c !== '5° 1ª');
    db.cursos = [...new Set(demo.cursos.concat(cursosExistentes))];

    if (Array.isArray(db.alumnos)) {
        db.alumnos.forEach(a => {
            if (a.c === '5° 1ª') a.c = '5° A';
        });
    }

    if (Array.isArray(db.registros)) {
        db.registros.forEach(r => {
            if (r.c === '5° 1ª') r.c = '5° A';
        });
    }

    if (!Array.isArray(db.alumnos)) db.alumnos = [];

    // Los nombres de ejemplo pasan a ser únicos entre cursos.
    db.cursos.forEach((curso, indiceCurso) => {
        const alumnosDelCurso = db.alumnos.filter(a => a.c === curso);
        const demoDelCurso = alumnosDemo.filter(a => a.c === curso);
        if (demoDelCurso.length === 0) return;

        alumnosDelCurso.forEach((alumno, indiceNombre) => {
            if (indiceNombre < 30) alumno.n = demoDelCurso[indiceNombre].n;
        });
    });

    let siguienteId = Math.max(0, ...db.alumnos.map(a => Number(a.id) || 0)) + 1;
    db.cursos.forEach(c => {
        const alumnosDelCurso = db.alumnos.filter(a => a.c === c);
        const demoDelCurso = alumnosDemo.filter(a => a.c === c);
        if (demoDelCurso.length === 0) return;

        for (let i = alumnosDelCurso.length; i < 30; i++) {
            db.alumnos.push({ id: siguienteId++, n: demoDelCurso[i].n, c });
        }
    });

    save();
    init();
}

function save() {
    localStorage.setItem(KEY, JSON.stringify(db));
}

function esc(s) {
    return String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
}

function fechaHoy() {
    const d = new Date();
    return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0');
}

function horaActual() {
    const d = new Date();
    return String(d.getHours()).padStart(2, '0') + ':' + String(d.getMinutes()).padStart(2, '0');
}

function autorizarGestion() {
    const clave = prompt('Ingresá la contraseña para gestionar alumnos:');
    if (clave === null) return false;
    if (clave === CLAVE_GESTION) return true;

    alert('Contraseña incorrecta.');
    return false;
}

function opciones(id, arr, first) {
    const el = $(id);
    const old = el.value;
    el.innerHTML = (first ? [first] : []).concat(arr).map(x => '<option>' + esc(x) + '</option>').join('');
    if ([...el.options].some(o => o.value === old)) el.value = old;
}

function init() {
    if ($('curso')) opciones('curso', db.cursos);
    if ($('filtroCurso')) opciones('filtroCurso', db.cursos, 'Todos');
    if ($('cursoNuevo')) opciones('cursoNuevo', db.cursos);
    if ($('fecha') && !$('fecha').value) $('fecha').value = fechaHoy();
    if ($('valorT')) $('valorT').value = db.t;
    if ($('valorR')) $('valorR').value = db.r;
    if ($('lista')) renderLista();
    if ($('alumnosLista')) renderAlumnos();
    if ($('tabla')) renderResumen();
}

function renderLista() {
    if (!$('curso') || !$('fecha') || !$('lista')) return;

    const c = $('curso').value;
    const d = $('fecha').value;
    const old = db.registros.find(x => x.c === c && x.d === d);

    marcas = {};
    horas = {};
    db.alumnos.filter(a => a.c === c).forEach(a => {
        marcas[a.id] = old?.m[a.id] || 'P';
        if (marcas[a.id] === 'T' || marcas[a.id] === 'R') {
            horas[a.id] = old?.h?.[a.id] || '';
        }
    });

    $('lista').innerHTML = db.alumnos.filter(a => a.c === c).map(a => `
        <div class="person">
            <b>${esc(a.n)}</b>
            <div class="marks">
                ${['P', 'A', 'T', 'R'].map(v => `
                    <button type="button" class="mark ${marcas[a.id] === v ? 'chosen' : ''}" data-id="${a.id}" data-v="${v}">${v}</button>
                `).join('')}
            </div>
            <label class="event-time" ${marcas[a.id] === 'T' || marcas[a.id] === 'R' ? '' : 'hidden'}>
                Hora <input type="time" data-hora="${a.id}" value="${horas[a.id] || ''}" aria-label="Hora de tardanza o retiro de ${esc(a.n)}">
            </label>
        </div>
    `).join('') || '<p>No hay alumnos en este curso. Agregalos en Alumnos.</p>';

    document.querySelectorAll('.mark').forEach(b => {
        b.onclick = () => {
            const id = b.dataset.id;
            const valor = b.dataset.v;
            marcas[id] = valor;
            if (valor === 'T' || valor === 'R') {
                if (!horas[id]) horas[id] = horaActual();
            } else {
                delete horas[id];
            }
            document.querySelectorAll('.mark[data-id="' + b.dataset.id + '"]').forEach(x => {
                x.classList.toggle('chosen', x === b);
            });
            const hora = document.querySelector('[data-hora="' + id + '"]');
            hora.closest('.event-time').hidden = valor !== 'T' && valor !== 'R';
            hora.value = horas[id] || '';
        };
    });

    document.querySelectorAll('[data-hora]').forEach(input => {
        input.onchange = () => {
            horas[input.dataset.hora] = input.value;
        };
    });
}

function guardar() {
    const c = $('curso')?.value;
    const d = $('fecha')?.value;

    if (!c || !d) {
        if ($('mensaje')) $('mensaje').textContent = 'Elegí curso y fecha.';
        return;
    }

    const sinHora = Object.keys(marcas).find(id =>
        (marcas[id] === 'T' || marcas[id] === 'R') && !horas[id]
    );
    if (sinHora) {
        if ($('mensaje')) $('mensaje').textContent = 'Completá la hora de cada tardanza o retiro.';
        return;
    }

    const i = db.registros.findIndex(x => x.c === c && x.d === d);
    const obj = { c, d, m: { ...marcas }, h: { ...horas } };

    if (i < 0) db.registros.push(obj);
    else db.registros[i] = obj;

    save();
    if ($('mensaje')) $('mensaje').textContent = 'Asistencia guardada.';
    renderResumen();
}

function periodoIncluye(fecha, periodo) {
    const mes = +fecha.slice(5, 7);
    return periodo === 'anio'
        || periodo === 'b1' && [3, 4].includes(mes)
        || periodo === 'b2' && [5, 6].includes(mes)
        || periodo === 'b3' && [8, 9].includes(mes)
        || periodo === 'b4' && [10, 11, 12].includes(mes);
}

function valor(id, p) {
    let n = 0;

    db.registros.forEach(x => {
        if (!x.m[id]) return;

        if (periodoIncluye(x.d, p)) {
            const v = x.m[id];
            n += v === 'A' ? 1 : v === 'T' ? db.t : v === 'R' ? db.r : 0;
        }
    });

    return n;
}

function renderResumen() {
    if (!$('tabla') || !$('filtroCurso') || !$('periodo')) return;

    const c = $('filtroCurso').value;
    const p = $('periodo').value;
    const al = db.alumnos.filter(a => c === 'Todos' || a.c === c);
    const alumnosPorId = new Map(db.alumnos.map(a => [String(a.id), a]));
    const registrosPeriodo = db.registros.filter(registro =>
        (c === 'Todos' || registro.c === c) && periodoIncluye(registro.d, p)
    );
    const eventosConHora = registrosPeriodo
        .flatMap(registro => Object.entries(registro.m || {})
            .filter(([, marca]) => marca === 'T' || marca === 'R')
            .map(([id, marca]) => ({
                alumno: alumnosPorId.get(id),
                fecha: registro.d,
                tipo: marca,
                hora: registro.h?.[id] || ''
            })))
        .filter(retiro => retiro.alumno)
        .sort((a, b) => b.fecha.localeCompare(a.fecha) || b.hora.localeCompare(a.hora));
    const eventosPorAlumno = new Map();
    eventosConHora.forEach(evento => {
        const id = String(evento.alumno.id);
        if (!eventosPorAlumno.has(id)) {
            eventosPorAlumno.set(id, { alumno: evento.alumno, eventos: [] });
        }
        eventosPorAlumno.get(id).eventos.push(evento);
    });
    const gruposDeEventos = [...eventosPorAlumno.values()]
        .sort((a, b) => a.alumno.n.localeCompare(b.alumno.n, 'es'));

    $('tabla').innerHTML = `
        <div class="stats">
            <div class="stat"><span>Alumnos</span><strong>${al.length}</strong></div>
            <div class="stat"><span>Asistencias guardadas</span><strong>${registrosPeriodo.length}</strong></div>
            <div class="stat"><span>Inasistencias acumuladas</span><strong>${al.reduce((s, a) => s + valor(a.id, p), 0).toFixed(2)}</strong></div>
        </div>
        <section class="summary-section" aria-labelledby="inasistenciasTitulo">
            <h4 id="inasistenciasTitulo">Inasistencias por alumno</h4>
            <div class="summary-table-wrap">
                <table class="summary-table">
                    <thead><tr><th>Alumno</th><th>Curso</th><th>Inasistencias</th><th>Estado</th></tr></thead>
                    <tbody>${al.map(a => {
                        const n = valor(a.id, p);
                        const alerta = n > 5 && p !== 'anio';
                        const estado = alerta ? 'No regular' : n >= 5 ? 'En alerta' : 'Regular';
                        const claseEstado = alerta ? 'status-danger' : n >= 5 ? 'status-warning' : 'status-ok';
                        return `<tr>
                            <td>${esc(a.n)}</td>
                            <td>${esc(a.c)}</td>
                            <td>${n.toFixed(2)}</td>
                            <td><span class="status-badge ${claseEstado}">${estado}</span></td>
                        </tr>`;
                    }).join('')}</tbody>
                </table>
            </div>
        </section>
        <section class="summary-section" aria-labelledby="retirosTitulo">
            <h4 id="retirosTitulo">Horarios de tardanzas y retiros</h4>
            ${gruposDeEventos.length ? `
                <details class="event-accordion">
                    <summary class="event-accordion-trigger">
                        <span>Ver alumnos con tardanzas o retiros</span>
                        <span class="event-count">${gruposDeEventos.length} alumnos · ${eventosConHora.length} eventos</span>
                    </summary>
                    <div class="student-event-groups">
                        ${gruposDeEventos.map(grupo => `
                            <details class="student-event">
                                <summary>
                                    <span class="student-event-name">${esc(grupo.alumno.n)}</span>
                                    <span class="student-event-course">${esc(grupo.alumno.c)}</span>
                                    <span class="event-count">${grupo.eventos.length} ${grupo.eventos.length === 1 ? 'evento' : 'eventos'}</span>
                                </summary>
                                <div class="summary-table-wrap">
                                    <table class="summary-table">
                                        <thead><tr><th>Fecha</th><th>Evento</th><th>Hora</th></tr></thead>
                                        <tbody>${grupo.eventos.map(evento => `
                                            <tr>
                                                <td>${esc(evento.fecha.split('-').reverse().join('/'))}</td>
                                                <td><span class="status-badge ${evento.tipo === 'T' ? 'status-warning' : 'status-retirement'}">${evento.tipo === 'T' ? 'Tarde' : 'Retiro'}</span></td>
                                                <td><span class="retirement-time">${esc(evento.hora || 'Sin hora cargada')}</span></td>
                                            </tr>
                                        `).join('')}</tbody>
                                    </table>
                                </div>
                            </details>
                        `).join('')}
                    </div>
                </details>
            ` : '<p class="empty-state">No hay tardanzas ni retiros registrados para este curso y período.</p>'}
        </section>
        <p class="small summary-note">Cálculo orientativo con los datos cargados. Bimestres: mar-abr, may-jun, ago-sep y oct-dic. Los eventos se muestran del más reciente al más antiguo.</p>
    `;
}

function renderAlumnos() {
    if (!$('alumnosLista')) return;

    $('alumnosLista').innerHTML = db.alumnos.map(a => `
        <div class="person">
            <span>${esc(a.n)} — ${esc(a.c)}</span>
            <button type="button" data-borrar="${a.id}">Eliminar</button>
        </div>
    `).join('');

    document.querySelectorAll('[data-borrar]').forEach(b => {
        b.onclick = () => {
            if (confirm('¿Eliminar alumno?') && autorizarGestion()) {
                db.alumnos = db.alumnos.filter(a => a.id != b.dataset.borrar);
                db.registros.forEach(r => {
                    delete r.m[b.dataset.borrar];
                    if (r.h) delete r.h[b.dataset.borrar];
                });
                save();
                init();
            }
        };
    });
}

function activarBotonAsistencia(id, valor) {
    marcas[id] = valor;
    if (valor === 'T' || valor === 'R') {
        if (!horas[id]) horas[id] = horaActual();
    } else {
        delete horas[id];
    }
    document.querySelectorAll('.mark[data-id="' + id + '"]').forEach(boton => {
        boton.classList.toggle('chosen', boton.dataset.v === valor);
    });
    const hora = document.querySelector('[data-hora="' + id + '"]');
    if (hora) {
        hora.closest('.event-time').hidden = valor !== 'T' && valor !== 'R';
        hora.value = horas[id] || '';
    }
}

function mostrarPestana(boton) {
    const pestaña = boton.dataset.tab;

    document.querySelectorAll('nav button').forEach(b => {
        b.classList.toggle('on', b === boton);
        b.setAttribute('aria-selected', b === boton ? 'true' : 'false');
    });

    document.querySelectorAll('.tab').forEach(seccion => {
        seccion.classList.toggle('hidden', seccion.id !== pestaña);
    });

    if (pestaña === 'resumen') renderResumen();
}

function generarAlumnosPorCurso(cursos) {
    return cursos.flatMap((curso, indiceCurso) =>
        nombresExoticos.map((nombre, indiceNombre) => {
            const indiceNombreFinal = (indiceNombre + indiceCurso * 11) % nombresExoticos.length;
            const indiceApellido = (indiceNombre + indiceCurso * 7) % apellidosExoticos.length;
            return {
                id: indiceCurso * 30 + indiceNombre + 1,
                n: `${nombresExoticos[indiceNombreFinal]} ${apellidosExoticos[indiceApellido]}`,
                c: curso
            };
        })
    );
}

function iniciarEventos() {
    if ($('curso')) $('curso').onchange = renderLista;
    if ($('fecha')) $('fecha').onchange = renderLista;
    if ($('guardar')) $('guardar').onclick = guardar;

    if ($('todos')) $('todos').onclick = () => {
        Object.keys(marcas).forEach(id => activarBotonAsistencia(id, 'P'));
    };

    if ($('filtroCurso')) $('filtroCurso').onchange = renderResumen;
    if ($('periodo')) $('periodo').onchange = renderResumen;

    if ($('agregar')) $('agregar').onclick = () => {
        const nombre = $('nombre').value.trim();
        const curso = $('cursoNuevo').value;

        if (!nombre) {
            alert('Escribí el nombre.');
            return;
        }

        if (!autorizarGestion()) return;

        db.alumnos.push({ id: Date.now(), n: nombre, c: curso });
        $('nombre').value = '';
        save();
        init();
    };

    if ($('guardarConfig')) $('guardarConfig').onclick = () => {
        const t = +$('valorT').value;
        const r = +$('valorR').value;

        if (t < 0 || t > 1 || r < 0 || r > 1) {
            alert('Usá valores entre 0 y 1.');
            return;
        }

        db.t = t;
        db.r = r;
        save();
        renderResumen();
        alert('Valores guardados');
    };

    if ($('reiniciar')) $('reiniciar').onclick = () => {
        if (confirm('Se borrarán los cambios. ¿Continuar?')) {
            db = JSON.parse(JSON.stringify(demo));
            save();
            init();
        }
    };
}

iniciarEventos();
cargarBaseDeDatos();
