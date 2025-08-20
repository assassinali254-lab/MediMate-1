export interface PillIdentificationResult {
  name: string;
  confidence: number;
  description: string;
}

export class PillIdentifier {
  private static mockDatabase = [
    {
      name: 'Acetaminophen 500mg (Tylenol)',
      shapes: ['round', 'oval'],
      colors: ['white', 'yellow'],
      imprints: ['TYLENOL', '500', 'T1'],
      description: 'Pain reliever and fever reducer'
    },
    {
      name: 'Ibuprofen 200mg (Advil)',
      shapes: ['round', 'oval'],
      colors: ['brown', 'orange', 'white'],
      imprints: ['ADVIL', '200', 'IBU'],
      description: 'Anti-inflammatory pain reliever'
    },
    {
      name: 'Metformin 500mg',
      shapes: ['oval', 'round'],
      colors: ['white'],
      imprints: ['MET', '500', 'M'],
      description: 'Diabetes medication'
    },
    {
      name: 'Lisinopril 10mg',
      shapes: ['round'],
      colors: ['pink', 'white'],
      imprints: ['L', '10', 'LIS'],
      description: 'Blood pressure medication'
    },
    {
      name: 'Vitamin D3 1000 IU',
      shapes: ['round', 'capsule'],
      colors: ['yellow', 'white'],
      imprints: ['D3', '1000', 'VIT'],
      description: 'Vitamin supplement'
    }
  ];

  static identifyByDescription(shape?: string, color?: string, imprint?: string): PillIdentificationResult[] {
    const results: PillIdentificationResult[] = [];
    
    for (const pill of this.mockDatabase) {
      let score = 0;
      let maxScore = 0;
      
      if (shape) {
        maxScore++;
        if (pill.shapes.some(s => s.toLowerCase().includes(shape.toLowerCase()))) {
          score++;
        }
      }
      
      if (color) {
        maxScore++;
        if (pill.colors.some(c => c.toLowerCase().includes(color.toLowerCase()))) {
          score++;
        }
      }
      
      if (imprint) {
        maxScore++;
        if (pill.imprints.some(i => i.toLowerCase().includes(imprint.toLowerCase()))) {
          score++;
        }
      }
      
      if (score > 0 && maxScore > 0) {
        const confidence = (score / maxScore) * 100;
        results.push({
          name: pill.name,
          confidence,
          description: pill.description
        });
      }
    }
    
    return results.sort((a, b) => b.confidence - a.confidence).slice(0, 3);
  }

  static async identifyByImage(imageFile: File): Promise<PillIdentificationResult[]> {
    // Mock image analysis - in a real app, this would use an AI service
    await new Promise(resolve => setTimeout(resolve, 2000)); // Simulate processing time
    
    // For demo purposes, return a random result based on filename or random selection
    const randomPill = this.mockDatabase[Math.floor(Math.random() * this.mockDatabase.length)];
    
    return [{
      name: randomPill.name,
      confidence: Math.floor(Math.random() * 30) + 70, // 70-100% confidence
      description: randomPill.description
    }];
  }
}
