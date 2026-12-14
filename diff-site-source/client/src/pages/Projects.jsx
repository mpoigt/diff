import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { request } from '../api';
import { Icon } from '../ui';

export default function Projects({ session }) {
  const [projects, setProjects] = useState([]);
  const [editing, setEditing] = useState(null);
  const [revision, setRevision] = useState(0);
  const [status, setStatus] = useState({});

  useEffect(() => {
    const controller = new AbortController();
    request(`/api/projects?limit=100&offset=0`, { token: session?.accessToken, signal: controller.signal })
      .then((data) => setProjects(data.items))
      .catch((error) => { if (!controller.signal.aborted) setStatus({ error: error.message }); });
    return () => controller.abort();
  }, [revision, session?.accessToken]);

  async function save(event) {
    event.preventDefault();
    const fields = Object.fromEntries(new FormData(event.currentTarget));
    setStatus({ pending: true });
    try {
      await request(editing?.id ? `/api/projects/${editing.id}` : '/api/projects', {
        method: editing?.id ? 'PATCH' : 'POST', token: session.accessToken,
        body: { name: fields.name, description: fields.description },
      });
      setEditing(null);
      setRevision((value) => value + 1);
      setStatus({});
    } catch (error) { setStatus({ error: error.message }); }
  }

  async function remove(project) {
    if (!window.confirm(`Удалить проект «${project.name}»? Сравнения сохранятся в общей истории.`)) return;
    try {
      await request(`/api/projects/${project.id}`, { method: 'DELETE', token: session.accessToken });
      setProjects((items) => items.filter((item) => item.id !== project.id));
      if (editing?.id === project.id) setEditing(null);
    } catch (error) { setStatus({ error: error.message }); }
  }

  if (!session) return <section className="empty-state gate"><Icon name="lock" size={26} /><h1>Проекты сравнений</h1><p>Войдите, чтобы управлять своими проектами.</p><Link className="button primary" to="/login">Войти</Link></section>;

  return <section>
    <div className="page-heading"><div><h1>Проекты сравнений</h1><p className="page-subtitle">Группируйте связанные сравнения по задачам.</p></div>
      <button className="primary" onClick={() => setEditing({ name: '', description: '' })}><Icon name="plus" />Создать проект</button></div>
    {status.error && <p className="notice error" role="alert">{status.error}</p>}
    {editing && <form className="module-form" onSubmit={save}>
      <h2>{editing.id ? 'Изменить проект' : 'Новый проект'}</h2>
      <label>Название<input name="name" required maxLength={100} defaultValue={editing.name} /></label>
      <label>Описание<textarea name="description" rows={3} maxLength={500} defaultValue={editing.description || ''} /></label>
      {status.error && <p className="notice error" role="alert">{status.error}</p>}
      <div className="actions"><button className="primary" disabled={status.pending}>{status.pending ? 'Сохранение…' : 'Сохранить'}</button><button type="button" onClick={() => { setEditing(null); setStatus({}); }}>Отмена</button></div>
    </form>}
    {!projects.length ? <div className="empty-state"><span className="state-icon"><Icon name="folder" size={24} /></span><h2>Пока нет проектов</h2><p>Создайте проект и добавляйте в него сравнения.</p></div> :
      <ul className="module-list">{projects.map((project) => <li key={project.id}>
        <Link className="module-card" to={`/projects/${project.id}`}><span className="record-icon"><Icon name="folder" /></span><span className="module-card-text"><strong>{project.name}</strong><span>{project.description || 'Без описания'}</span></span><Icon name="chevron" size={17} /></Link>
        <div className="module-actions"><button onClick={() => setEditing(project)} aria-label={`Изменить ${project.name}`}><Icon name="edit" size={15} />Изменить</button><button className="danger-button" onClick={() => remove(project)} aria-label={`Удалить ${project.name}`}><Icon name="trash" size={15} />Удалить</button></div>
      </li>)}</ul>}
  </section>;
}
