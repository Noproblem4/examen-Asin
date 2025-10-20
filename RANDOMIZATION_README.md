# Funcionalidad de Randomización de Opciones

Esta aplicación ahora incluye funcionalidad para randomizar las opciones de respuesta en los exámenes, haciendo que cada intento sea único y más desafiante.

## 🎲 Características

- **Randomización automática**: Las opciones se mezclan automáticamente al iniciar un examen
- **Controles manuales**: Botones para randomizar o restaurar el orden original
- **Estado visual**: Indicadores claros del estado actual (randomizado vs original)
- **Preservación de respuestas correctas**: Las respuestas correctas se mantienen pero en diferente orden

## 📁 Archivos Creados

### 1. `src/utils/randomizeOptions.js`
Utilidades para randomizar arrays de opciones:
- `shuffleArray()`: Mezcla un array usando Fisher-Yates
- `randomizeQuestionOptions()`: Randomiza opciones de una pregunta
- `randomizeAllQuestions()`: Randomiza todas las preguntas
- `randomizeWithSeed()`: Randomización reproducible con semilla

### 2. `src/hooks/useRandomizedQuiz.js`
Hook personalizado para manejar la randomización:
- Estado de randomización
- Controles para randomizar/restaurar
- Configuración flexible
- Auto-randomización opcional

### 3. `src/components/RandomizedQuiz.jsx`
Componente completo de quiz con randomización:
- Interfaz de usuario completa
- Controles de randomización
- Manejo de respuestas
- Retroalimentación visual

### 4. `src/components/QuizExample.jsx`
Ejemplo de implementación que muestra:
- Cómo usar el hook `useRandomizedQuiz`
- Controles de randomización
- Visualización del estado

## 🚀 Cómo Usar

### Opción 1: Hook Personalizado
```jsx
import { useRandomizedQuiz } from '../hooks/useRandomizedQuiz';

function MiQuiz({ preguntas }) {
  const {
    questions: preguntasRandomizadas,
    isRandomized,
    randomizeQuestions,
    resetToOriginal
  } = useRandomizedQuiz(preguntas, {
    enableRandomization: true,
    autoRandomizeOnMount: true
  });

  return (
    <div>
      <button onClick={randomizeQuestions}>🎲 Randomizar</button>
      <button onClick={resetToOriginal}>🔄 Original</button>
      
      {preguntasRandomizadas.map(pregunta => (
        // Renderizar pregunta...
      ))}
    </div>
  );
}
```

### Opción 2: Utilidades Directas
```jsx
import { randomizeAllQuestions } from '../utils/randomizeOptions';

function procesarPreguntas(preguntas) {
  const preguntasRandomizadas = randomizeAllQuestions(preguntas);
  return preguntasRandomizadas;
}
```

## 🎯 Integración en Quiz Existente

El componente `Quiz.jsx` ya ha sido modificado para incluir:

1. **Importación del hook**:
```jsx
import { useRandomizedQuiz } from '../hooks/useRandomizedQuiz';
```

2. **Uso del hook**:
```jsx
const {
  questions: displayQuestions,
  isRandomized,
  randomizeQuestions,
  resetToOriginal
} = useRandomizedQuiz(questions, {
  enableRandomization: true,
  autoRandomizeOnMount: true
});
```

3. **Controles de UI**:
- Botón "🎲 Randomizar Opciones"
- Botón "🔄 Orden Original" 
- Indicador de estado visual

## ⚙️ Configuración

El hook `useRandomizedQuiz` acepta opciones:

```jsx
const opciones = {
  enableRandomization: true,    // Habilitar randomización
  useSeed: false,              // Usar semilla para reproducibilidad
  seed: 42,                    // Semilla específica
  autoRandomizeOnMount: true   // Auto-randomizar al montar
};
```

## 🔧 Personalización

### Cambiar Algoritmo de Randomización
Modifica `shuffleArray()` en `randomizeOptions.js`:

```jsx
export const shuffleArray = (array) => {
  // Tu algoritmo personalizado aquí
  return shuffled;
};
```

### Estilos Personalizados
Los controles usan clases de Tailwind CSS que puedes personalizar:

```jsx
className="px-3 py-1.5 text-sm bg-blue-600 text-white rounded-md hover:bg-blue-700"
```

## 📊 Formato de Datos Esperado

Las preguntas deben tener esta estructura:

```jsx
const pregunta = {
  id: 1,
  number: 1,
  title: "¿Pregunta?",
  options: [
    { text: "Opción A", isCorrect: false },
    { text: "Opción B", isCorrect: true },
    { text: "Opción C", isCorrect: false }
  ]
};
```

## 🎮 Controles de Usuario

- **🎲 Randomizar Opciones**: Mezcla las opciones de todas las preguntas
- **🔄 Orden Original**: Restaura el orden original
- **Estado Visual**: Muestra si está randomizado (✅) o en orden original (📋)

## 🧪 Ejemplo de Prueba

Para probar la funcionalidad:

1. Importa `QuizExample` en tu `App.jsx`
2. Renderiza el componente
3. Usa los controles para ver la randomización en acción

```jsx
import QuizExample from './components/QuizExample';

// En tu componente
<QuizExample />
```

## 🔄 Compatibilidad

- ✅ Compatible con el sistema de quiz existente
- ✅ Preserva todas las funcionalidades actuales
- ✅ No rompe el código existente
- ✅ Fácil de activar/desactivar

## 📝 Notas Técnicas

- La randomización usa el algoritmo Fisher-Yates para distribución uniforme
- El estado se resetea automáticamente cuando cambian las preguntas
- Los controles se ocultan cuando el examen está calificado
- Compatible con modo práctica y examen
