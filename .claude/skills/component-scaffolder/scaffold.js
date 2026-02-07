#!/usr/bin/env node

/**
 * Generador de componentes React para OlmoDesign.
 * Genera componentes con estructura estándar, props tipadas y Tailwind.
 *
 * Uso: node scaffold.js '<json_config>'
 */

const config = JSON.parse(process.argv[2]);
const { name, zone = 'dashboard', type = 'server', props = [] } = config;

const filePath = `src/components/${zone}/${name}.tsx`;
const useClient = type === 'client' ? '"use client";\n\n' : '';

// Generar interface de props
const propsInterface = props.length > 0
  ? `interface ${name}Props {\n${props.map(p => {
      const optional = p.optional ? '?' : '';
      return `  ${p.name}${optional}: ${p.type};`;
    }).join('\n')}\n}`
  : null;

// Generar destructuring de props
const propsDestructure = props.length > 0
  ? `{ ${props.map(p => p.name).join(', ')} }: ${name}Props`
  : '';

// Generar imports necesarios
const imports = [];
if (type === 'client') {
  // Detectar si necesita useState/useEffect por alguna prop callback
  const hasCallbacks = props.some(p => p.type.includes('=>'));
  if (hasCallbacks) {
    imports.push('import { useState } from "react";');
  }
}

const component = `${useClient}${imports.length > 0 ? imports.join('\n') + '\n\n' : ''}${propsInterface ? propsInterface + '\n\n' : ''}/**
 * ${name} — Componente de la zona ${zone}.
 * TODO: implementar contenido real.
 */
export function ${name}(${propsDestructure}) {
  return (
    <div className="rounded-lg border border-gray-200 bg-white p-4 shadow-sm dark:border-gray-700 dark:bg-gray-800">
      {/* TODO: implementar contenido del componente */}
      <p className="text-sm text-gray-500 dark:text-gray-400">
        ${name} — pendiente de implementar
      </p>
    </div>
  );
}
`;

console.log(`\n${'─'.repeat(60)}`);
console.log(`📄 ${filePath}`);
console.log('─'.repeat(60));
console.log(component);
console.log(`\n✅ Componente ${name} generado (${type}, zona: ${zone}).`);
