import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { request } from '../api';
import { Icon } from '../ui';

const DEFAULT_OPTIONS = { ignoreTrailingWhitespace: true, ignoreCase: false, ignoreWhitespace: false, ignoreEmptyLines: false, contextLines: 3 };

export default function ComparisonPresets({ session }) {
  const [items, setItems] = useState([]);
  const [editing, setEditing] = useState(null);
  const [revision, setRevision] = useState(0);
  const [status, setStatus] = useState({});

  useEffect(() => {
    const controller = new AbortController();
    request(`/api/comparison-presets?limit=100&offset=0`, { token: session?.accessToken, signal: controller.signal })
      .then((data) => setItems(data.items))
      .catch((error) => { if (!controller.signal.aborted) setStatus({ error: error.message }); });
    return () => controller.abort();
  }, [revision, session?.accessToken]);

  function startCreate() { setEditing({ name: '', description: '', options: DEFAULT_OPTIONS }); setStatus({}); }
  function startEdit(preset) { setEditing(preset); setStatus({}); }

  async function save(event) {
    event.preventDefault();
    const form = event.currentTarget;
    const fields = Object.fromEntries(new FormData(form));
    const options = Object.fromEntries(Object.keys(DEFAULT_OPTIONS).map((key) => {
      const field = form.elements.namedItem(key);
      return [key, field.type === 'checkbox' ? field.checked : Number(field.value)];
    }));
    const body = { name: fields.name, description: fields.description || null, options };
    setStatus({ pending: true });
    try {
      await request(editing.id ? `/api/comparison-presets/${editing.id}` : '/api/comparison-presets', {
        method: editing.id ? 'PUT' : 'POST', token: session.accessToken, body,
      });
      setEditing(null);
      setStatus({});
      setRevision((value) => value + 1);
    } catch (error) { setStatus({ error: error.message }); }
  }

  async function remove(preset) {
    if (!window.confirm(`Удалить профиль «${preset.name}»? Сохранённые сравнения сохранят применённые параметры.`)) return;
    try {
      await request(`/api/comparison-presets/${preset.id}`, { method: 'DELETE', token: session.accessToken });
      setItems((current) => current.filter((item) => item.id !== preset.id));
      if (editing?.id === preset.id) setEditing(null);
    } catch (error) { setStatus({ error: error.message }); }
  }

  if (!session) return <section className="empty-state gate"><Icon name="lock" size={26} /><h1>Профили сравнения</h1><p>Войдите, чтобы управлять профилями.</p><Link className="button primary" to="/login">Войти</Link></section>;

  return <section>
    <div className="page-heading"><div><h1>Профили сравнения</h1><p className="page-subtitle">Сохраняйте параметры обработки строк и применяйте их при сравнении.</p></div><button className="primary" onClick={startCreate}><Icon name="plus" />Создать профиль</button></div>
    {status.error && <p className="notice error" role="alert">{status.error}</p>}
    {editing && <form className="module-form" onSubmit={save}>
      <h2>{editing.id ? 'Изменить профиль' : 'Новый профиль'}</h2>
      <label>Название<input name="name" required maxLength={80} defaultValue={editing.name} /></label>
      <label>Описание<textarea name="description" rows={2} maxLength={1000} defaultValue={editing.description || ''} /></label>
      <fieldset className="options-fieldset"><legend>Параметры сравнения</legend>
        <label className="check-option"><input type="checkbox" name="ignoreTrailingWhitespace" defaultChecked={editing.options?.ignoreTrailingWhitespace ?? true} />Игнорировать пробелы и табуляции в конце строки</label>
        <label className="check-option"><input type="checkbox" name="ignoreCase" defaultChecked={editing.options?.ignoreCase ?? false} />Не учитывать регистр букв</label>
        <label className="check-option"><input type="checkbox" name="ignoreWhitespace" defaultChecked={editing.options?.ignoreWhitespace ?? false} />Игнорировать все пробельные символы</label>
        <label className="check-option"><input type="checkbox" name="ignoreEmptyLines" defaultChecked={editing.options?.ignoreEmptyLines ?? false} />Исключать пустые строки из сравнения</label>
        <label className="context-field">Контекстных строк до/после изменения<input name="contextLines" type="number" min="0" max="50" defaultValue={editing.options?.contextLines ?? 3} /></label>
      </fieldset>
      {status.error && <p className="notice error" role="alert">{status.error}</p>}
      <div className="actions"><button className="primary" disabled={status.pending}>{status.pending ? 'Сохранение…' : 'Сохранить профиль'}</button><button type="button" onClick={() => { setEditing(null); setStatus({}); }}>Отмена</button></div>
    </form>}
    {!items.length ? <div className="empty-state"><span className="state-icon"><Icon name="settings" size={24} /></span><h2>Профилей пока нет</h2><p>Профиль позволяет применять одни и те же правила к разным сравнениям.</p></div> :
      <ul className="module-list">{items.map((preset) => <li key={preset.id}>
        <div className="module-card"><span className="record-icon"><Icon name="settings" /></span><span className="module-card-text"><strong>{preset.name}</strong><span>{preset.description || 'Без описания'}</span><small>{Object.entries(preset.options).filter(([key, value]) => key !== 'contextLines' && value === true).map(([key]) => key).join(', ') || 'Стандартные параметры'}</small></span><span className="module-card-meta">Контекст: {preset.options.contextLines}</span></div>
        <div className="module-actions"><button onClick={() => startEdit(preset)}><Icon name="edit" size={15} />Изменить</button><button className="danger-button" onClick={() => remove(preset)}><Icon name="trash" size={15} />Удалить</button></div>
      </li>)}</ul>}
  </section>;
}
