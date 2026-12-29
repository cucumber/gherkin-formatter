import fs from 'node:fs'
import path from 'node:path'

import { expect } from 'chai'
import { globbySync } from 'globby'
import {GherkinDocumentFormatter} from "../src/index.js";
import parse from './parse.js'

function _normalizeEol(value: string) {
  return value.replaceAll(/\r\n/g, '\n')
}

describe('GherkinDocumentFormatter', () => {
  function testcases(
    actualPath: string,
    expectedPath: string
  ): ReadonlyArray<{ name: string; actualPath: string; expectedPath: string }> {
    const featureFiles = globbySync(`*.feature`, {
      cwd: path.join(import.meta.dirname, actualPath),
      absolute: true,
    })

    return featureFiles.map((actualPath) => {
      const basename = path.basename(actualPath)
      const [name] = basename.split('.')
      return {
        name,
        actualPath,
        expectedPath: path.join(import.meta.dirname, expectedPath, `${basename}`),
      }
    })
  }

  function format(featureFile: string): string {
    const featureFileContents = fs.readFileSync(featureFile, {
      encoding: 'utf-8',
    })

    const document = parse(featureFileContents)
    const formatter = new GherkinDocumentFormatter();
    return formatter.format(document)
  }

  function test(testCase: { name: string; actualPath: string; expectedPath: string }) {
    const formatted = format(testCase.actualPath)
    const expectedOutput = fs.readFileSync(testCase.expectedPath, {
      encoding: 'utf-8',
    })
    // Remove trailing empty line
    expect(formatted).to.eq(_normalizeEol(expectedOutput))
  }

  describe('CompatibilityKit', () => {
    testcases(
      '../../testdata/compatibility-kit/src',
      '../../testdata/compatibility-kit/src'
    ).forEach((testCase) => {
      it(testCase.name, () => test(testCase))
    })
  })

  describe('GherkinFormatter', () => {
    testcases(
        '../../testdata/gherkin-formatter/src',
        '../../testdata/gherkin-formatter/expected'
    ).forEach((testCase) => {
      it(testCase.name, () => test(testCase))
    })
  })

  describe('GherkinUtils', () => {
    testcases(
        '../../testdata/gherkin-utils/src', //
        '../../testdata/gherkin-utils/expected'
    ).forEach((testCase) => {
      it(testCase.name, () => test(testCase))
    })
  })

})
