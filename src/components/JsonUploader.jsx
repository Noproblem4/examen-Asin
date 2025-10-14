import { useState } from 'react';

export default function JsonUploader({ onQuestionsLoaded }) {
  const [error, setError] = useState('');

  const handleFileChange = (event) => {
    const file = event.target.files[0];
    if (!file) {
      return;
    }

    const reader = new FileReader();
    reader.onload = (e) => {
      try {
        const json = JSON.parse(e.target.result);
        // Validar la estructura del JSON
        if (Array.isArray(json) && json.every(q => q.question && Array.isArray(q.options))) {
          onQuestionsLoaded(json, file.name);
          setError('');
        } else {
          setError('El archivo JSON no tiene el formato de preguntas esperado.');
        }
      } catch (err) {
        setError('Error al procesar el archivo JSON. Asegúrate de que el formato sea correcto.');
      }
    };
    reader.onerror = () => {
      setError('No se pudo leer el archivo.');
    };
    reader.readAsText(file);
  };

  return (
    <div className="p-4 bg-white shadow-md rounded-lg max-w-md mx-auto my-8">
      <label htmlFor="json-upload" className="block text-sm font-medium text-gray-700 mb-2">
        Sube un examen en formato JSON
      </label>
      <input
        id="json-upload"
        type="file"
        accept=".json"
        onChange={handleFileChange}
        className="block w-full text-sm text-gray-500 file:mr-4 file:py-2 file:px-4 file:rounded-full file:border-0 file:text-sm file:font-semibold file:bg-blue-50 file:text-blue-700 hover:file:bg-blue-100"
      />
      {error && <p className="text-red-500 text-sm mt-2">{error}</p>}
    </div>
  );
}