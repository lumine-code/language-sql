const { describe, beforeEach, afterEach, it } = require("node:test");
const assert = require("node:assert/strict");
describe("SQL numeric literal highlights in native editors", () => {
  let editor;

  beforeEach(async (t) => {
    for (const method of ["openExternal", "openPath", "showItemInFolder", "openApplication"])
      t.mock.method(lumine.shell, method, async () => {});
    t.mock.method(lumine.application, "openWindow", async () => {});
    await lumine.packages.activatePackage("language-sql");
    editor = await lumine.workspace.open();
    editor.setGrammar(lumine.grammars.grammarForScopeName("source.sql"));
  });

  afterEach(() => editor?.destroy());

  async function scopesFor(literal) {
    editor.setText(`SELECT ${literal};`);
    assert.equal(await editor.whenGrammarSettled(), true);
    assert.equal(
      editor.getSyntaxNodeAtBufferPosition([0, 0], (node) => !node.parent).hasError,
      false,
    );
    return editor.scopeDescriptorForBufferPosition([0, 7]).getScopesArray();
  }

  it("highlights an integer as a numeric constant", async () => {
    assert.ok((await scopesFor("42")).includes("constant.numeric.sql"));
  });

  it("highlights a decimal as a floating point constant", async () => {
    assert.ok((await scopesFor("12.5")).includes("constant.numeric.float.sql"));
  });

  it("keeps quoted digits in the string scope", async () => {
    const scopes = await scopesFor("'42'");
    assert.ok(scopes.includes("string.quoted.double.sql"));
    assert.ok(!scopes.includes("constant.numeric.sql"));
    assert.ok(!scopes.includes("constant.numeric.float.sql"));
  });
});
