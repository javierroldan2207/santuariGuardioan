// src/context/CreaturesContext.tsx

import { createContext, useState, useEffect, useContext, ReactNode } from 'react';
import { creatureService } from '../services/creatures.service';
import { Creature, CreaturesContextType } from '../types'; // Importamos los tipos

// 1. Creamos el contexto. Lo tipamos con 'CreaturesContextType | undefined' 
//    porque inicialmente es null (o undefined si usamos {})
const CreaturesContext = createContext<CreaturesContextType | undefined>(undefined);

// 2. Hook personalizado para usar el contexto fácilmente
export const useCreatures = (): CreaturesContextType => {
  const context = useContext(CreaturesContext);
  if (!context) throw new Error('useCreatures debe usarse dentro de un CreaturesProvider');
  return context;
};

// Definimos las Props para el Provider (solo espera 'children')
interface CreaturesProviderProps {
  children: ReactNode;
}

// 3. El Provider que envolverá la app
export const CreaturesProvider = ({ children }: CreaturesProviderProps) => {
  const [creatures, setCreatures] = useState<Creature[]>([]);

  // Carga inicial
  useEffect(() => {
    loadCreatures();
  }, []);

  const loadCreatures = async (): Promise<void> => {
    try {
      const data: Creature[] = await creatureService.getAll();
      setCreatures(data);
    } catch (error) {
      console.error(error);
    }
  };

  const rescueCreature = async (name: string, species: string): Promise<void> => {
    const newCreature = { name, species, happiness: 50 };
    try {
      const savedCreature: Creature = await creatureService.create(newCreature);
      setCreatures([...creatures, savedCreature]);
    } catch (error) {
      console.error(error);
    }
  };

  const feedCreature = async (creature: Creature): Promise<void> => {
    if (creature.happiness >= 100) return;
    const updatedData = { ...creature, happiness: creature.happiness + 10 };
    
    try {
      const result: Creature = await creatureService.update(creature.id, updatedData);
      setCreatures(creatures.map(c => c.id === result.id ? result : c));
    } catch (error) {
      console.error(error);
    }
  };

  const releaseCreature = async (id: string): Promise<void> => {
    try {
      await creatureService.delete(id);
      setCreatures(creatures.filter(c => c.id !== id));
    } catch (error) {
      console.error(error);
    }
  };

  // Objeto de valor del contexto que cumple con la interfaz CreaturesContextType
  const contextValue: CreaturesContextType = {
    creatures, 
    rescueCreature, 
    feedCreature, 
    releaseCreature 
  };
  
  // Exponemos el estado y las funciones
  return (
    <CreaturesContext.Provider value={contextValue}>
      {children}
    </CreaturesContext.Provider>
  );
};