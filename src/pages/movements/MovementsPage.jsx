import { useEffect, useState } from 'react';
import { cashClosesApi, movementsApi, notebooksApi, reportsApi } from '../../services/api';
import SummaryCards from './SummaryCards';
import NotebookSummaryTable from './NotebookSummaryTable';
import CashCloseSection from './CashCloseSection';
import MovementForm from './MovementForm';
import MovementList from './MovementList';

export default function MovementsPage({ user }) {
  const isAdmin = user?.role === 'ADMIN';
  const [notebooks, setNotebooks] = useState([]);
  const [movements, setMovements] = useState([]);
  const [summary, setSummary] = useState(null);
  const [cashStatus, setCashStatus] = useState(null);
  const [closeHistory, setCloseHistory] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    loadData();
  }, []);

  async function loadData() {
    try {
      const requests = [
        notebooksApi.getAll(),
        movementsApi.getAll(),
        ...(isAdmin ? [reportsApi.getSummary(), cashClosesApi.getToday(), cashClosesApi.getHistory()] : []),
      ];

      const [nbs, movPage, rep, cStatus, cHist] = await Promise.all(requests);
      setNotebooks(nbs);
      setMovements(movPage.content || []);
      if (isAdmin) {
        if (rep) setSummary(rep);
        if (cStatus) setCashStatus(cStatus);
        if (cHist) setCloseHistory(cHist);
      }
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }

  async function handleCreateMovement(data) {
    setError('');
    try {
      await movementsApi.create(data);
      await loadData();
      return true;
    } catch (err) {
      setError(err.message);
      return false;
    }
  }

  async function handleCloseRegister(data) {
    setError('');
    try {
      await cashClosesApi.close(data);
      await loadData();
      return true;
    } catch (err) {
      setError(err.message);
      return false;
    }
  }

  if (loading) {
    return (
      <div className="py-16 text-center text-slate-500 text-sm">
        Cargando resumen y movimientos del día...
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {error && (
        <div className="p-3 bg-red-50 border border-red-200 text-red-700 rounded-xl text-sm">
          {error}
        </div>
      )}

      {isAdmin && summary && (
        <div className="space-y-4">
          <SummaryCards summary={summary} />
          <NotebookSummaryTable byNotebook={summary.byNotebook} />
          <CashCloseSection
            cashStatus={cashStatus}
            history={closeHistory}
            onCloseRegister={handleCloseRegister}
          />
        </div>
      )}

      <MovementForm notebooks={notebooks} onCreateMovement={handleCreateMovement} />

      <MovementList movements={movements} />
    </div>
  );
}
