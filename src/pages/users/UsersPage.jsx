import { useEffect, useState } from 'react';
import { usersApi } from '../../services/api';
import UserForm from './UserForm';
import UserTable from './UserTable';

export default function UsersPage() {
  const [users, setUsers] = useState([]);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    loadUsers();
  }, []);

  async function loadUsers() {
    try {
      setUsers(await usersApi.getAll());
    } catch (err) {
      setError(err.message);
    }
  }

  async function handleCreateUser(data) {
    setError('');
    setLoading(true);
    try {
      await usersApi.create(data);
      await loadUsers();
      return true;
    } catch (err) {
      setError(err.message);
      return false;
    } finally {
      setLoading(false);
    }
  }

  async function handleToggle(id) {
    try {
      await usersApi.toggle(id);
      await loadUsers();
    } catch (err) {
      setError(err.message);
    }
  }

  return (
    <div className="space-y-6">
      {error && (
        <div className="p-3 bg-red-50 border border-red-200 text-red-700 rounded-xl text-sm">
          {error}
        </div>
      )}

      <UserForm loading={loading} onCreateUser={handleCreateUser} />

      <UserTable users={users} onToggle={handleToggle} />
    </div>
  );
}
