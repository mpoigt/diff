import { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { request } from '../api';
import { BackLink, Icon, RecordDate } from '../ui';

export default function ProjectDetails({ session }) {
  const { id } = useParams();
  const [data, setData] = useState(null);
  const [status, setStatus] = useState({ loading: true });
  const [revision, setRevision] = useState(0);
  const navigate = useNavigate();

  useEffect(() => {
    const controller = new AbortController();
    Promise.all([
      request(`/api/projects/${id}`, { token: session?.accessToken, signal: controller.signal }),
      request(`/api/projects/${id}/diffs?limit=100&offset=0`, { token: session?.accessToken, signal: controller.signal }),
    ]).then(([project, comparisons]) => { setData({ project, comparisons }); setStatus({}); })
      .catch((error) => { if (!controller.signal.aborted) setStatus({ error: error.message }); });
    return () => controller.abort();
  }, [id, revision, session?.accessToken]);

  async function detach(diff) {
    try {
      await request(`/api/diffs/${diff.id}`, { method: 'PATCH', token: session.accessToken, body: { projectId: null } });
      setRevision((value) => value + 1);
    } catch (error) { setStatus({ error: error.message }); }
  }

  if (!session) return <section className="empty-state gate"><Icon name="lock" size={26} /><h1>Проект сравнений</h1><p>Войдите, чтобы просмотреть проект.</p><Link className="button primary" to="/login">Войти</Link></section>;

  return <section>
    <BackLink to="/projects">К проектам</BackLink>
    {status.loading && !data && <p className="notice" role="status">Загрузка проекта…</p>}
    {status.error && <p className="notice error" role="alert">{status.error}</p>}
    {data && <>
      <div className="page-heading"><div><h1>{data.project.name}</h1><p className="page-subtitle">{data.project.description || 'Без описания'}</p><p className="detail-meta">Создано <RecordDate value={data.project.createdAt} /></p></div>
        <Link className="button primary" to="/diffs/new" state={{ projectId: id }}><Icon name="plus" />Новое сравнение</Link></div>
      <div className="section-heading"><h2>Сравнения ({data.comparisons.total})</h2></div>
      {!data.comparisons.items.length ? <div className="empty-state"><span className="state-icon"><Icon name="compare" size={24} /></span><h2>В проекте пока нет сравнений</h2><p>Создайте сравнение, чтобы добавить его сюда.</p></div> :
        <ul className="module-list">{data.comparisons.items.map((diff) => <li key={diff.id}>
          <Link className="module-card" to={`/diffs/${diff.id}`}><span className="record-icon"><Icon name="compare" /></span><span className="module-card-text"><strong>{diff.title}</strong><span>{diff.fileA.name} → {diff.fileB.name}</span></span><span className="module-card-meta">{diff.stats.similarity}% · <RecordDate value={diff.createdAt} /></span></Link>
          <div className="module-actions"><button onClick={() => navigate(`/diffs/${diff.id}/edit`)}><Icon name="edit" size={15} />Изменить</button><button onClick={() => detach(diff)}><Icon name="minus" size={15} />Убрать из проекта</button></div>
        </li>)}</ul>}
    </>}
  </section>;
}
