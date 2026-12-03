import { Hono } from "hono";
import { Layout } from "../components/Layout";
import { Alert, Button, Card, CardContent, CardHeader, CardTitle, Input, Label } from "../components/ui";
import {
  AGENT_NAME_MAX,
  issueManualConnection,
  listAgentConnections,
  normalizeAgentName,
  revokeAgentConnection,
  type AgentConnectionSummary,
} from "../lib/agentConnections";

/** 本人のエージェント接続の一覧・手動発行・取り消し。画面向けなのでAccessの内側(requireUser)に置く */
export const mcpSettingsRoute = new Hono<{
  Bindings: Env;
  Variables: { userEmail: string };
}>();

const code = "rounded bg-muted px-1 py-0.5 font-mono text-[0.85em] break-all";

const fmt = (iso: string) => new Date(iso).toLocaleString("ja-JP", { timeZone: "Asia/Tokyo" });

function McpSettingsPage({
  mcpUrl,
  connections,
  issued,
  error,
}: {
  mcpUrl: string;
  connections: AgentConnectionSummary[];
  issued?: { name: string; token: string };
  error?: string;
}) {
  return (
    <Layout title="エージェント接続">
      <h1 class="text-2xl font-semibold">エージェント接続(MCP)</h1>
      <Card>
        <CardContent class="flex flex-col gap-2">
          <p>
            AIエージェントからMCPでこのリストを操作できます。接続先URLは{" "}
            <code class={code}>{mcpUrl}</code> です。
          </p>
          <ul class="ml-5 list-disc text-muted-foreground">
            <li>OAuthに対応したエージェント: URLを登録するだけで、ブラウザに許可画面が開きます。</li>
            <li>
              OAuthに対応していないエージェント(Museなど): 下でトークンを発行し、
              <code class={code}>Authorization: Bearer &lt;トークン&gt;</code> ヘッダーとして登録します。
            </li>
            <li>90日間使われなかった接続は自動で失効します。</li>
          </ul>
        </CardContent>
      </Card>

      {issued && (
        <div class="flex flex-col gap-2 rounded-xl border border-amber-600/50 bg-card p-4 text-sm">
          <p class="text-amber-700">
            「{issued.name}」のトークンです。この画面を離れると二度と表示されないので、今すぐコピーしてください。
          </p>
          <Input type="text" readonly value={issued.token} aria-label="発行したトークン" class="font-mono" />
        </div>
      )}

      <Card>
        <CardHeader>
          <CardTitle>
            <h2>トークンを発行</h2>
          </CardTitle>
        </CardHeader>
        <CardContent>
          <form method="post" action="/settings/mcp/connections" class="flex max-w-md flex-col gap-4">
            {error && <Alert>{error}</Alert>}
            <Label>
              接続の名前(一覧での表示用)
              <Input name="name" required maxlength={AGENT_NAME_MAX} placeholder="例: Muse" />
            </Label>
            <Button type="submit" class="self-start">
              発行
            </Button>
          </form>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>
            <h2>接続一覧</h2>
          </CardTitle>
        </CardHeader>
        <CardContent>
          {connections.length === 0 ? (
            <p class="text-muted-foreground">接続はありません。</p>
          ) : (
            <ul class="flex flex-col divide-y">
              {connections.map((conn) => (
                <li class="flex flex-wrap items-center gap-2 py-2">
                  <div class="min-w-0 flex-1">
                    <strong class="font-medium">{conn.name}</strong>
                    <span class="text-muted-foreground">({conn.origin})</span>
                    <br />
                    <span class="text-xs text-muted-foreground">
                      作成 {fmt(conn.createdAt)} / 最終利用 {fmt(conn.lastUsedAt)}
                    </span>
                  </div>
                  <form method="post" action={`/settings/mcp/connections/${conn.id}/delete`}>
                    <Button type="submit" variant="destructive" size="sm">
                      取り消す
                    </Button>
                  </form>
                </li>
              ))}
            </ul>
          )}
        </CardContent>
      </Card>
    </Layout>
  );
}

mcpSettingsRoute.get("/settings/mcp", async (c) => {
  const connections = await listAgentConnections(c.env.DB, c.get("userEmail"));
  return c.html(<McpSettingsPage mcpUrl={new URL("/mcp", c.req.url).href} connections={connections} />);
});

// トークンはリダイレクト先に渡せない(URLに残る)ので、POSTの応答でそのまま表示する
mcpSettingsRoute.post("/settings/mcp/connections", async (c) => {
  const userEmail = c.get("userEmail");
  const raw = await c.req.parseBody();
  const name = normalizeAgentName(raw.name);
  const mcpUrl = new URL("/mcp", c.req.url).href;
  if (!name) {
    const connections = await listAgentConnections(c.env.DB, userEmail);
    return c.html(
      <McpSettingsPage
        mcpUrl={mcpUrl}
        connections={connections}
        error={`名前は1〜${AGENT_NAME_MAX}文字で入力してください。`}
      />,
      400,
    );
  }
  const { token } = await issueManualConnection(c.env.DB, userEmail, name);
  const connections = await listAgentConnections(c.env.DB, userEmail);
  c.header("Cache-Control", "no-store");
  return c.html(<McpSettingsPage mcpUrl={mcpUrl} connections={connections} issued={{ name, token }} />);
});

mcpSettingsRoute.post("/settings/mcp/connections/:id/delete", async (c) => {
  await revokeAgentConnection(c.env.DB, c.req.param("id"), c.get("userEmail"));
  return c.redirect("/settings/mcp");
});
