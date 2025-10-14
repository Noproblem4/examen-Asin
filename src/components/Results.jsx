import { useState, useMemo } from 'react';

export default function Results({ history }) {
  const [filter, setFilter] = useState('');

  const filteredHistory = useMemo(() => {
    if (!filter) {
      return history;
    }
    return history.filter(item => item.name.toLowerCase().includes(filter.toLowerCase()));
  }, [history, filter]);

  const examTypes = useMemo(() => [...new Set(history.map(item => item.name))], [history]);

  return (
    <div className="my-8 p-4 bg-white shadow-md rounded-lg">
      <h2 className="text-xl font-bold mb-4">Historial de Resultados</h2>
      <div className="flex gap-4 mb-4">
        <input
          type="text"
          placeholder="Filtrar por nombre de examen..."
          value={filter}
          onChange={(e) => setFilter(e.target.value)}
          className="border border-gray-300 rounded px-2 py-1 flex-grow"
        />
        <select onChange={(e) => setFilter(e.target.value)} className="border border-gray-300 rounded px-2 py-1">
          <option value="">Todos los exámenes</option>
          {examTypes.map(type => <option key={type} value={type}>{type}</option>)}
        </select>
      </div>

      <div className="overflow-x-auto">
        <table className="min-w-full divide-y divide-gray-200">
          <thead className="bg-gray-50">
            <tr>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Examen</th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Puntuación</th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Porcentaje</th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Fecha</th>
            </tr>
          </thead>
          <tbody className="bg-white divide-y divide-gray-200">
            {filteredHistory.map((result, index) => (
              <tr key={index}>
                <td className="px-6 py-4 whitespace-nowrap">{result.name}</td>
                <td className="px-6 py-4 whitespace-nowrap">{result.score}/{result.total}</td>
                <td className="px-6 py-4 whitespace-nowrap">{result.percentage}%</td>
                <td className="px-6 py-4 whitespace-nowrap">{new Date(result.date).toLocaleString()}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}