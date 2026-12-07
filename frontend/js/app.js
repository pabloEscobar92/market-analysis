
const $ = id => document.getElementById(id);
let data;

const missing = 'No disponible';

const categories = {
  regulacion: 'Regulación',
  inversion_institucional: 'ETF e inversión institucional',
  macroeconomia: 'Macroeconomía',
  mercado: 'Mercado y precio',
  mineria: 'Minería',
  on_chain: 'On-chain',
  tecnologia: 'Tecnología',
  adopcion: 'Adopción',
  seguridad: 'Seguridad',
  otros: 'Otros'
};

function text(value) {
  return typeof value === 'string' && value.trim()
    ? value.trim()
    : missing;
}

function dateText(value) {
  if (!value) return missing;

  const date = new Date(value);

  return Number.isNaN(date.getTime())
    ? missing
    : date.toLocaleString('es-ES', {
        dateStyle: 'medium',
        timeStyle: 'short'
      });
}

function element(tag, value, cls = '') {
  const el = document.createElement(tag);
  el.textContent = value;
  el.className = cls;
  return el;
}

function field(card, label, value, cls = '') {
  const row = document.createElement('p');

  row.append(
    element('strong', label + ': '),
    element('span', value, cls)
  );

  card.append(row);
}

function render(type) {
  const container = $('items');
  container.replaceChildren();

  const entries = type === 'all'
    ? [...data.noticias, ...data.tweets]
    : data[type] || [];

  if (!entries.length) {
    container.textContent =
      'No hay publicaciones disponibles en esta sección.';
    return;
  }

  for (const item of entries) {
    if (!item || typeof item !== 'object') continue;

    const card = document.createElement('article');

    const category = text(item.categoria);
    const impact = text(item.impacto).toLowerCase();

    const validImpact = [
      'alcista',
      'bajista',
      'neutral'
    ].includes(impact);

    const score = item.relevancia;

    const relevance =
      Number.isInteger(score) &&
      score >= 1 &&
      score <= 10
        ? `${score}/10`
        : missing;

    // Categoría
    card.append(
      element(
        'div',
        'Categoría: ' +
          (Object.hasOwn(categories, category)
            ? categories[category]
            : category),
        'meta'
      )
    );

    // Titular
    card.append(
      element('h2', text(item.titulo))
    );

    // Resumen en español
    field(card, 'Resumen', text(item.resumen));

    // Fuente y autor
    field(card, 'Fuente', text(item.fuente));
    field(card, 'Autor', text(item.autor));

    // Fecha de publicación
    field(
      card,
      'Fecha de publicación',
      dateText(item.fecha)
    );

    // Impacto potencial
    field(
      card,
      'Impacto potencial',
      validImpact
        ? impact[0].toUpperCase() + impact.slice(1)
        : missing,
      validImpact ? impact : ''
    );

    // Relevancia estimada
    field(card, 'Relevancia estimada', relevance);

    // Justificación del impacto
    field(
      card,
      'Justificación del impacto',
      text(
        item.justificacion_impacto ??
        item.justificacion_del_impacto ??
        item.justificacion
      )
    );

    // URL original
    const linkRow = document.createElement('p');

    linkRow.append(
      element('strong', 'URL original: ')
    );

    try {
      const url = new URL(item.url);

      if (!['https:', 'http:'].includes(url.protocol)) {
        throw new Error('URL no válida');
      }

      const a = element('a', url.href);

      a.href = url.href;
      a.target = '_blank';
      a.rel = 'noopener noreferrer';
      a.style.overflowWrap = 'anywhere';

      linkRow.append(a);

    } catch {
      linkRow.append(
        document.createTextNode(missing)
      );
    }

    card.append(linkRow);
    container.append(card);
  }
}

// Cargar el último informe de Bitcoin
fetch('./data/bitcoin/latest.json', {
  cache: 'no-store'
})
  .then(response => {
    if (!response.ok) {
      throw new Error('No se pudo cargar el JSON');
    }

    return response.json();
  })

  .then(report => {
    data = {
      ...report,
      noticias: Array.isArray(report.noticias)
        ? report.noticias
        : [],
      tweets: Array.isArray(report.tweets)
        ? report.tweets
        : []
    };

    // Resumen general
    $('summary').textContent = text(data.resumen);

    // Fecha de actualización
    $('date').textContent = data.actualizado
      ? 'Actualizado: ' + dateText(data.actualizado)
      : 'Pendiente de primera actualización';

    // Mostrar todas las publicaciones
    render('all');

    // Filtros de noticias y tweets
    document
      .querySelectorAll('button[data-type]')
      .forEach(button => {
        button.onclick = () => {
          document
            .querySelectorAll('button[data-type]')
            .forEach(other => {
              other.classList.toggle(
                'active',
                other === button
              );
            });

          render(button.dataset.type);
        };
      });
  })

  .catch(() => {
    $('summary').textContent =
      'No se pudo cargar el informe.';
  });
