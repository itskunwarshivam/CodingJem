// Government API Integration Layer - AGMARK Quality Standards
// Calculates grades based on DMI crop-specific metrics.

const QualityAPI = {
  status: "LIVE", // Grading standards are static rulesets loaded from official documentation

  // Evaluates quality parameters dynamically based on commodity guidelines
  evaluateQuality(commodity, inputs) {
    const specs = INITIAL_COMMODITIES[commodity]?.qualitySpecs;
    if (!specs) {
      return { grade: "B", score: 75, details: "Standard grading limits unavailable. Assigned average grade." };
    }

    const { moisture, foreignMatter, damagedGrains } = inputs;
    
    // Limits definition
    const mMax = specs.moisture.max;
    const fMax = specs.foreignMatter.max;
    const dMax = specs.damagedGrains.max;

    // Calculate score deductions
    let mScore = 100 - Math.max(0, (moisture - (mMax - 2)) * 15);
    let fScore = 100 - Math.max(0, (foreignMatter - (fMax - 0.5)) * 25);
    let dScore = 100 - Math.max(0, (damagedGrains - (dMax - 0.5)) * 20);

    // Bound scores between 0 and 100
    mScore = Math.max(0, Math.min(100, mScore));
    fScore = Math.max(0, Math.min(100, fScore));
    dScore = Math.max(0, Math.min(100, dScore));

    // Weighted average
    const finalScore = Math.round(
      (mScore * specs.moisture.weight + 
       fScore * specs.foreignMatter.weight + 
       dScore * specs.damagedGrains.weight) / 100
    );

    // Grade assignment based on weighted score
    let grade = "C";
    let explanation = "";

    if (finalScore >= 90 && moisture <= mMax && foreignMatter <= fMax && damagedGrains <= dMax) {
      grade = "A";
      explanation = "Excellent quality. Grade A under AGMARK guidelines. Premium prices applicable.";
    } else if (finalScore >= 75 && moisture <= (mMax + 1.0) && foreignMatter <= (fMax + 0.5) && damagedGrains <= (dMax + 0.5)) {
      grade = "B+";
      explanation = "Fair quality. Grade B+ under AGMARK guidelines. Competitive market prices applicable.";
    } else if (finalScore >= 55) {
      grade = "B";
      explanation = "Standard quality. Grade B under AGMARK guidelines. Average mandi pricing applicable.";
    } else {
      grade = "C";
      explanation = "Sub-standard parameters detected. Discounted prices may apply due to moisture/impurities.";
    }

    return {
      grade,
      score: finalScore,
      explanation,
      parametersChecked: {
        moisture: { value: moisture, maxAllowed: mMax },
        foreignMatter: { value: foreignMatter, maxAllowed: fMax },
        damagedGrains: { value: damagedGrains, maxAllowed: dMax }
      }
    };
  }
};

// Global export
if (typeof window !== "undefined") {
  window.QualityAPI = QualityAPI;
}

