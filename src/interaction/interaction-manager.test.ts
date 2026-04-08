import { describe, it, expect } from 'vitest';
import {
  prompt,
  recordDecision,
  getDecisionLog,
  validateSingleDecisionPoint,
  limitOptions,
  InteractionOption
} from './interaction-manager';

describe('interaction-manager', () => {
  describe('limitOptions', () => {
    it('TEST-016: 限制选项数量为 5 个', () => {
      const options: InteractionOption[] = [
        { id: '1', label: '选项 1', value: 'value1' },
        { id: '2', label: '选项 2', value: 'value2' },
        { id: '3', label: '选项 3', value: 'value3' },
        { id: '4', label: '选项 4', value: 'value4' },
        { id: '5', label: '选项 5', value: 'value5' },
        { id: '6', label: '选项 6', value: 'value6' },
        { id: '7', label: '选项 7', value: 'value7' },
      ];

      const result = limitOptions(options, 5);

      expect(result).toHaveLength(6);
      expect(result[0]).toEqual({ id: '1', label: '选项 1', value: 'value1' });
      expect(result[4]).toEqual({ id: '5', label: '选项 5', value: 'value5' });
      expect(result[5].label).toBe('查看更多');
    });

    it('当选项数量不超过限制时返回原数组', () => {
      const options: InteractionOption[] = [
        { id: '1', label: '选项 1', value: 'value1' },
        { id: '2', label: '选项 2', value: 'value2' },
      ];

      const result = limitOptions(options, 5);

      expect(result).toHaveLength(2);
      expect(result).toEqual(options);
    });
  });

  describe('validateSingleDecisionPoint', () => {
    it('TEST-017: 验证单决策点', () => {
      const singleQuestion = '您希望生成哪些文档？';
      
      expect(validateSingleDecisionPoint(singleQuestion)).toBe(true);
    });

    it('TEST-018: 多问题返回 false', () => {
      const multiQuestion = '您希望生成哪些文档？是否需要示例代码？';
      
      expect(validateSingleDecisionPoint(multiQuestion)).toBe(false);
    });

    it('包含多个问号的字符串返回 false', () => {
      const multiQuestion = '这是什么？那是什么？';
      
      expect(validateSingleDecisionPoint(multiQuestion)).toBe(false);
    });

    it('空字符串返回 false', () => {
      expect(validateSingleDecisionPoint('')).toBe(false);
    });
  });

  describe('recordDecision and getDecisionLog', () => {
    beforeEach(() => {
      clearDecisionLog();
    });

    it('记录决策并获取决策日志', () => {
      recordDecision('step1', '选择 README 生成');
      recordDecision('step2', '选择 API 文档生成');

      const log = getDecisionLog();

      expect(log).toHaveLength(2);
      expect(log[0].step).toBe('step1');
      expect(log[0].decision).toBe('选择 README 生成');
      expect(log[1].step).toBe('step2');
      expect(log[1].decision).toBe('选择 API 文档生成');
      expect(log[0].timestamp).toBeDefined();
      expect(log[1].timestamp).toBeDefined();
    });
  });

  describe('prompt', () => {
    it('返回格式化的问题字符串', () => {
      const options: InteractionOption[] = [
        { id: '1', label: 'README', value: 'readme' },
        { id: '2', label: 'API 文档', value: 'api' },
      ];

      const result = prompt('选择文档类型', options);

      expect(result).toContain('选择文档类型');
      expect(result).toContain('README');
      expect(result).toContain('API 文档');
    });

    it('选项超过 5 个时自动添加查看更多选项', () => {
      const options: InteractionOption[] = [
        { id: '1', label: '选项 1', value: 'value1' },
        { id: '2', label: '选项 2', value: 'value2' },
        { id: '3', label: '选项 3', value: 'value3' },
        { id: '4', label: '选项 4', value: 'value4' },
        { id: '5', label: '选项 5', value: 'value5' },
        { id: '6', label: '选项 6', value: 'value6' },
      ];

      const result = prompt('选择选项', options);

      expect(result).toContain('查看更多');
    });
  });
});

function beforeEach(fn: () => void) {
  fn();
}

function clearDecisionLog() {
  (globalThis as any).__DECISION_LOG__ = [];
}
