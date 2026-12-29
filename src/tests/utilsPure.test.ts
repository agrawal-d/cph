globalThis.logger = { ...console };
import {
    serializeForInlineScript,
    words_in_text,
    toPascalCase,
    stripProblemIndex,
} from '../utilsPure';

describe('problem name parser', () => {
    test('mix of latin, non latin and numbers', () => {
        const output = ['apple', '12345', 'mango', 'India', 'こんにちは', '7'];
        const input = 'apple 12345 mango India こんにちは 7';
        expect(words_in_text(input, '[\\p{L}]+|[0-9]+')).toEqual(output);
    });

    test('just a number', () => {
        const output = ['23'];
        const input = '23';
        expect(words_in_text(input, '[\\p{L}]+|[0-9]+')).toEqual(output);
    });

    test('just a word', () => {
        const output = ['grapes'];
        const input = 'grapes';
        expect(words_in_text(input, '[\\p{L}]+|[0-9]+')).toEqual(output);
    });

    test('word and number', () => {
        const output = ['grapes', '1'];
        const input = 'grapes1';
        expect(words_in_text(input, '[\\p{L}]+|[0-9]+')).toEqual(output);
    });

    test('mix of latin, non latin, numbers, and apostrophes', () => {
        const output = [
            "apple's",
            '12345',
            "mango's",
            "India's",
            "こん'に'ち'は",
            '7',
        ];
        const input = "apple's 12345 mango's India's こん'に'ち'は 7";
        expect(words_in_text(input, "[\\p{L}']+|[0-9']+")).toEqual(output);
    });

    test('number and apostrophe', () => {
        const output = ["2'3"];
        const input = "2'3";
        expect(words_in_text(input, "[\\p{L}']+|[0-9']+")).toEqual(output);
    });

    test('word and apostrophe', () => {
        const output = ["grape's"];
        const input = "grape's";
        expect(words_in_text(input, "[\\p{L}']+|[0-9']+")).toEqual(output);
    });

    test('word and number and apostrophes', () => {
        const output = ["grape's", "1's"];
        const input = "grape's 1's";
        expect(words_in_text(input, "[\\p{L}0-9']+")).toEqual(output);
    });
});

describe('toPascalCase', () => {
    test('converts underscore-separated words to PascalCase', () => {
        expect(toPascalCase('two_sum')).toBe('TwoSum');
    });

    test('handles multiple words', () => {
        expect(toPascalCase('hello_world_test')).toBe('HelloWorldTest');
    });

    test('handles single word', () => {
        expect(toPascalCase('hello')).toBe('Hello');
    });

    test('handles mixed case input', () => {
        expect(toPascalCase('HELLO_WORLD')).toBe('HelloWorld');
    });

    test('preserves numbers as-is', () => {
        expect(toPascalCase('problem_123_test')).toBe('Problem123Test');
    });

    test('prefixes with Problem when result starts with number', () => {
        expect(toPascalCase('123_456')).toBe('Problem123456');
    });

    test('prefixes single number with Problem', () => {
        expect(toPascalCase('123')).toBe('Problem123');
    });

    test('prefixes when starts with number followed by words', () => {
        expect(toPascalCase('123_hello_world')).toBe('Problem123HelloWorld');
    });

    test('handles empty string', () => {
        expect(toPascalCase('')).toBe('');
    });

    test('handles consecutive underscores', () => {
        expect(toPascalCase('hello__world')).toBe('HelloWorld');
    });

    test('handles real problem names', () => {
        expect(toPascalCase('A_Watermelon')).toBe('AWatermelon');
        expect(toPascalCase('Two_Sum')).toBe('TwoSum');
        expect(toPascalCase('Binary_Search_Tree')).toBe('BinarySearchTree');
    });
});

describe('serializeForInlineScript', () => {
    test('preserves Windows paths without creating escape sequences', () => {
        const pythonCommand =
            'C:\\Users\\ExampleUser\\AppData\\Roaming\\uv\\python\\cpython-xxx\\python.exe';
        const serialized = serializeForInlineScript(pythonCommand);

        expect(serialized).toContain('C:\\\\Users\\\\ExampleUser');
        expect(serialized).toContain(
            'Roaming\\\\uv\\\\python\\\\cpython-xxx\\\\python.exe',
        );
        expect(JSON.parse(serialized)).toBe(pythonCommand);
    });

    test('escapes characters that can terminate or alter an inline script', () => {
        const value = "'</script><script>alert(1)</script>\n\u2028\u2029&";
        const serialized = serializeForInlineScript({ value });

        expect(serialized).not.toMatch(/[<>&\u2028\u2029]/u);
        expect(JSON.parse(serialized)).toEqual({ value });
    });
});

describe('stripProblemIndex', () => {
    test('keeps a dash that belongs to the title', () => {
        const name = 'B1. Wonderful Coloring - 1';
        expect(stripProblemIndex(name)).toEqual(name);
    });
    test('removes only the leading index', () => {
        expect(stripProblemIndex('A - Two - Sum')).toEqual('Two - Sum');
        expect(stripProblemIndex('Problem A - Sum')).toEqual('Sum');
    });
});
