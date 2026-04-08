export interface InteractionOption {
  id: string;
  label: string;
  value: string;
}

export interface DecisionRecord {
  step: string;
  decision: string;
  timestamp: string;
}

const decisionLog: DecisionRecord[] = [];

export function prompt(question: string, options: InteractionOption[]): string {
  const limitedOptions = limitOptions(options, 5);
  
  let result = `${question}\n\n`;
  limitedOptions.forEach((option, index) => {
    result += `${index + 1}. ${option.label}\n`;
  });
  result += '\n请输入选项编号：';
  
  return result;
}

export function recordDecision(step: string, decision: string): void {
  const record: DecisionRecord = {
    step,
    decision,
    timestamp: new Date().toISOString(),
  };
  decisionLog.push(record);
}

export function getDecisionLog(): DecisionRecord[] {
  return [...decisionLog];
}

export function validateSingleDecisionPoint(question: string): boolean {
  if (!question || question.trim() === '') {
    return false;
  }
  
  const questionMarks = (question.match(/\？/g) || []).length + (question.match(/\?/g) || []).length;
  return questionMarks === 1;
}

export function limitOptions(options: InteractionOption[], maxCount: number): InteractionOption[] {
  if (options.length <= maxCount) {
    return [...options];
  }
  
  const limited = options.slice(0, maxCount);
  const moreOption: InteractionOption = {
    id: '__more__',
    label: '查看更多',
    value: '__more__',
  };
  
  return [...limited, moreOption];
}
