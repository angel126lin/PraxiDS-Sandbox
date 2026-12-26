import { useState } from 'react';
import {
  ActivityChip,
  AdvisorControl,
  AdvisorMessage,
  ChatWindow,
  Composer,
  ComposerGroup,
  CreateWorkpaperMenu,
  EditorToolbar,
  EntryDropdown,
  EntryMenuRow,
  FileTreeRow,
  GpsNode,
  GuideChip,
  KeyTermCard,
  Menu,
  MenuItem,
  OutlineItem,
  OverviewItemRow,
  PaperPage,
  PermissionCard,
  ProjectTab,
  ProjectTabStrip,
  ProjectToolbar,
  ProjectTooltip,
  QuestionCard,
  SecResultCard,
  SheetCell,
  SheetTab,
  SignedOffBadge,
  SignedOffNotice,
  Spreadsheet,
  ToolbarButton,
  TreeRow,
  UserMessage,
  WorkflowRunRow,
  WorkflowsCard,
  WorkingMessage,
  WorkpaperCard,
  WorkpaperGraphic,
  c,
  t,
  workpaperKinds,
  type EditorFormat,
  type EditorMode,
  type Effort,
  type ProjectTabItem,
  type SheetCellKind,
} from '../ds';
import { Spec } from './Spec';

const initialTabs: ProjectTabItem[] = [
  { id: 'overview', icon: 'grid_view', label: 'Overview', closable: false },
  { id: 'memo', icon: 'description', label: 'ASC 606 contract memo' },
  { id: 'terms', icon: 'fact_check', label: 'Brightline MSA key terms' },
  { id: 'five', icon: 'lan', label: 'Five-step revenue analysis', working: true },
  { id: 'alloc', icon: 'table', label: 'Transaction price allocation' },
  { id: 'pdf', icon: 'draft', label: 'Brightline MSA - executed.pdf', draft: true },
];

const memo = `1. Background
Brightline Retail Inc. ("Brightline") entered into a three-year Master Services Agreement with the Company on January 1, 2026 for platform subscriptions and implementation services.

2. Identifying the contract
The MSA and Order Form 1 were entered into at the same time with the same customer and are combined and accounted for as a single contract under ASC 606-10-25-9.

3. Performance obligations
The Company identified two performance obligations: (a) the platform subscription, satisfied over time, and (b) implementation services, which are distinct because the customer can benefit from the platform with readily available resources.

4. Renewal options
The customer may renew for two successive 12-month terms at the fees in Schedule B. The renewal price steps up 4% a year, consistent with list price increases, so the option does not provide a material right.`;

const gpsNodes = [
  { label: 'Q1', text: 'Is there a contract with a customer?' },
  { label: 'Q2', text: 'Are the services distinct?' },
  { label: 'Q3', text: 'Renewal option a material right?' },
];

const cellKinds: { kind: SheetCellKind; label: string; selected?: boolean }[] = [
  { kind: 'corner', label: '' },
  { kind: 'column-header', label: 'A' },
  { kind: 'row-header', label: '1' },
  { kind: 'text', label: 'Subscription' },
  { kind: 'number', label: '1,200,000' },
  { kind: 'total', label: '1,450,000' },
  { kind: 'text', label: 'Selected', selected: true },
];

export function WorkspaceGallery() {
  const [tabs, setTabs] = useState(initialTabs);
  const [tabId, setTabId] = useState('overview');
  const [advisorOpen, setAdvisorOpen] = useState(false);
  const [advisorMenu, setAdvisorMenu] = useState<HTMLElement | null>(null);
  const [created, setCreated] = useState<string | null>(null);
  const [folderOpen, setFolderOpen] = useState(true);
  const [fileMenu, setFileMenu] = useState<HTMLElement | null>(null);
  const [formats, setFormats] = useState<EditorFormat[]>([]);
  const [font, setFont] = useState('Roboto');
  const [fontSize, setFontSize] = useState('11');
  const [mode, setMode] = useState<EditorMode>('Editing');
  const [answer, setAnswer] = useState<string | null>('No');
  const [gps, setGps] = useState(2);
  const [guides, setGuides] = useState(['ASC 606-10-55', 'ASC 842-10-15']);
  const [guide, setGuide] = useState('ASC 606-10-55');
  const [outline, setOutline] = useState(2);
  const [panelView, setPanelView] = useState<'thread' | 'zero' | 'new'>('thread');
  const [panelProject, setPanelProject] = useState<string | undefined>();
  const [draft, setDraft] = useState('');
  const [auto, setAuto] = useState(false);
  const [effort, setEffort] = useState<Effort>('standard');
  const [progress, setProgress] = useState(75);

  return (
    <>
      <h2 style={{ ...t('Title/Section'), color: c('text/default'), margin: '32px 0 0' }}>Project workspace</h2>

      <Spec name="Project/Toolbar & Project/Tab strip" description="Workspace / Project name on bg/app, the Advisor control with its unread badge, then the tabs. Tabs can be selected and closed; Overview can't be closed." column>
        <div style={{ borderRadius: 8, overflow: 'hidden', boxShadow: `inset 0 0 0 1px ${c('line/default')}` }}>
          <ProjectToolbar
            workspace="Revenue Contracts"
            project="Brightline Retail MSA review"
            advisorOpen={advisorOpen}
            advisorCount={2}
            onAdvisor={() => setAdvisorOpen((o) => !o)}
            onAdvisorMenu={setAdvisorMenu}
          />
          <ProjectTabStrip
            tabs={tabs}
            selectedId={tabId}
            onSelect={setTabId}
            onClose={(id) => {
              setTabs((list) => list.filter((x) => x.id !== id));
              if (id === tabId) setTabId('overview');
            }}
          />
          <div style={{ height: 48, backgroundColor: c('bg/panel'), display: 'flex', alignItems: 'center', padding: '0 16px', ...t('Small/Label'), color: c('text/tertiary') }}>
            {tabs.find((x) => x.id === tabId)?.label}
            {tabs.length < initialTabs.length ? (
              <button style={{ marginLeft: 12, ...t('Small/Label'), color: c('accent/default'), background: 'none', border: 0, cursor: 'pointer', textDecoration: 'underline' }} onClick={() => setTabs(initialTabs)}>
                Reset tabs
              </button>
            ) : null}
          </div>
        </div>
        <Menu anchorEl={advisorMenu} open={!!advisorMenu} onClose={() => setAdvisorMenu(null)}>
          <MenuItem icon="add" onClick={() => setAdvisorMenu(null)}>New conversation</MenuItem>
          <MenuItem icon="history" onClick={() => setAdvisorMenu(null)}>Conversations in this project</MenuItem>
          <MenuItem icon="account_tree" onClick={() => setAdvisorMenu(null)}>Run workflow</MenuItem>
        </Menu>
      </Spec>

      <Spec name="Project/Tab" description="Rest, Selected, Draft (italic, text/muted) and Advisor working (sparkle in ai). Hover a resting tab to see Close.">
        <ProjectTab icon="description" label="Revenue memo" />
        <ProjectTab icon="description" label="Revenue memo" selected />
        <ProjectTab icon="description" label="Revenue memo" draft selected />
        <ProjectTab icon="description" label="Revenue memo" working />
      </Spec>

      <Spec name="Project/Advisor control · Signed off badge · Activity chip · Tooltip">
        <AdvisorControl count={2} />
        <AdvisorControl open count={2} />
        <SignedOffBadge />
        <ActivityChip />
        <ActivityChip size="small" />
        <ProjectTooltip title="You have view-only access to this project" open placement="right">
          <span style={{ ...t('Small/Label'), color: c('text/tertiary') }}>Tooltip →</span>
        </ProjectTooltip>
      </Spec>

      <Spec name="Project/Signed off notice" column>
        <div style={{ width: 700 }}>
          <SignedOffNotice />
        </div>
      </Spec>

      <Spec name="Workpaper graphic" description="Document, Spreadsheet, PDF form, Datasheet, Benchmark.">
        {workpaperKinds.map((k) => (
          <WorkpaperGraphic key={k.kind} kind={k.kind} />
        ))}
      </Spec>

      <Spec name="Overview/Workpaper card, Tree row & Item row" description="Hover a linked item to see Settings." column>
        <div style={{ width: 538, display: 'flex', flexDirection: 'column', gap: 12 }}>
          <WorkpaperCard
            kind="document"
            title="ASC 842 lease memo"
            items={[
              { icon: 'fact_check', name: 'Lease classification review' },
              { icon: 'lan', name: 'Lease modification analysis' },
              { icon: 'lan', name: 'Discount rate support' },
            ]}
          />
          <OverviewItemRow icon="lan" name="Lease modification analysis" />
          <div style={{ paddingLeft: 36 }}>
            <TreeRow icon="fact_check" name="Lease classification review" />
            <TreeRow icon="fact_check" name="Lease classification review" last />
          </div>
        </div>
      </Spec>

      <Spec name="Overview/Entry dropdown & Menu row" description="Click Create workpaper to open its menu. Benchmark Report is shown disabled." column>
        <div style={{ width: 538, display: 'flex', flexDirection: 'column', gap: 12 }}>
          <CreateWorkpaperMenu disabledKinds={['benchmark']} onCreate={(k) => setCreated(k)} />
          {created ? <span style={{ ...t('Small/Caption'), color: c('text/tertiary') }}>Created a {created} workpaper.</span> : null}
          <EntryDropdown title="Create workpaper" helper="Documents, Spreadsheets, PDF forms, Reporting Data, and Benchmark Reports" open />
          <div style={{ borderRadius: 4, overflow: 'hidden', boxShadow: `inset 0 0 0 1px ${c('line/default')}` }}>
            <EntryMenuRow kind="document" label="Document" hint="Memos and white papers" />
            <EntryMenuRow kind="document" label="Document" hint="Memos and white papers" disabled />
            <EntryMenuRow footer label="Browse templates" />
          </div>
        </div>
      </Spec>

      <Spec name="Overview/Toolbar button">
        <ToolbarButton icon="upload" label="Upload" />
        <ToolbarButton icon="create_new_folder" label="New folder" />
        <ToolbarButton icon="upload" label="Upload" disabled />
      </Spec>

      <Spec name="Overview/File row" description="Click the folder to open or close it. Hover a file for More." column>
        <div role="tree" style={{ width: '100%', maxWidth: 1092, borderRadius: 6, boxShadow: `inset 0 0 0 1px ${c('line/default')}`, backgroundColor: c('bg/surface'), overflow: 'hidden' }}>
          <FileTreeRow type="folder" name="Contracts" open={folderOpen} onClick={() => setFolderOpen((o) => !o)} />
          {folderOpen ? (
            <>
              <FileTreeRow type="file" depth={1} name="Brightline MSA - executed.pdf" onMore={setFileMenu} />
              <FileTreeRow type="file" depth={1} name="Order Form 1.pdf" status="processing" onMore={setFileMenu} />
              <FileTreeRow type="file" depth={1} name="Schedule B - pricing.xlsx" status="failed" onMore={setFileMenu} />
            </>
          ) : null}
          <FileTreeRow type="folder" name="Board minutes" />
        </div>
        <Menu anchorEl={fileMenu} open={!!fileMenu} onClose={() => setFileMenu(null)}>
          <MenuItem icon="open_in_new" onClick={() => setFileMenu(null)}>Open</MenuItem>
          <MenuItem icon="download" onClick={() => setFileMenu(null)}>Download</MenuItem>
          <MenuItem icon="delete" danger onClick={() => setFileMenu(null)}>Delete</MenuItem>
        </Menu>
      </Spec>

      <Spec name="Workpaper/Editor toolbar & Project/Paper page" description="Bold, italic and underline toggle; font, size and mode open menus. The page body is editable." column>
        <div style={{ borderRadius: 8, overflow: 'hidden', boxShadow: `inset 0 0 0 1px ${c('line/default')}` }}>
          <EditorToolbar
            font={font}
            fontSize={fontSize}
            formats={formats}
            mode={mode}
            onFontChange={setFont}
            onFontSizeChange={setFontSize}
            onModeChange={setMode}
            onToggleFormat={(f) => setFormats((list) => (list.includes(f) ? list.filter((x) => x !== f) : [...list, f]))}
          />
          <div style={{ display: 'flex', justifyContent: 'center', padding: 24, backgroundColor: c('bg/panel'), maxHeight: 560, overflow: 'auto' }}>
            <PaperPage
              title="ASC 606 contract memo"
              subtitle="Brightline Retail Inc. — Master Services Agreement"
              editable={mode !== 'Viewing'}
              bodyStyle={{
                fontFamily: font === 'Roboto' ? undefined : font,
                fontSize: Number(fontSize) + 3,
                fontWeight: formats.includes('bold') ? 600 : 400,
                fontStyle: formats.includes('italic') ? 'italic' : undefined,
                textDecoration: formats.includes('underline') ? 'underline' : undefined,
              }}
            >
              {memo}
            </PaperPage>
          </div>
        </div>
      </Spec>

      <Spec name="Contract review/Key term card" column>
        <div style={{ width: 520 }}>
          <KeyTermCard
            name="Renewal option"
            categories={[{ label: 'Material right', tone: 'purple' }]}
            summary="The customer may renew for two successive 12-month terms at the fees in Schedule B, which step up 4% a year."
            references={['p. 2', 'Schedule B']}
          />
        </div>
      </Spec>

      <Spec name="Guided analysis/Question card & GPS node" description="Answer the question; click a GPS node to make it current." column>
        <div style={{ width: 560 }}>
          <QuestionCard
            number="Q3"
            question="Does the contract include a renewal option that gives the customer a material right?"
            value={answer}
            onChange={setAnswer}
            analysis="The renewal price steps up 4% a year, in line with list price increases, so the option does not give a discount incremental to the range normally given to that class of customer (ASC 606-10-55-42)."
          />
        </div>
        <div style={{ display: 'flex', gap: 12, flexWrap: 'wrap' }}>
          {gpsNodes.map((n, i) => (
            <GpsNode key={n.label} label={n.label} text={n.text} state={i === gps ? 'current' : i < gps ? 'answered' : 'default'} onClick={() => setGps(i)} />
          ))}
          <GpsNode kind="conclusion" label="Conclusion" text="No material right" />
        </div>
      </Spec>

      <Spec name="Spreadsheet/Cell & Sheet tab" description="Every cell kind, then a live sheet: click a cell or use the arrow keys." column>
        <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', alignItems: 'center' }}>
          {cellKinds.map((k, i) => (
            <SheetCell key={i} kind={k.kind} selected={k.selected}>
              {k.label}
            </SheetCell>
          ))}
          <SheetTab>Allocation</SheetTab>
          <SheetTab selected>Allocation</SheetTab>
        </div>
        <Spreadsheet
          sheets={['Allocation', 'SSP', 'Inputs']}
          columnWidths={[200, 120, 120, 120]}
          totalRows={[3]}
          rows={[
            ['Performance obligation', 'SSP', 'Allocation %', 'Allocated price'],
            ['Platform subscription', 1200000, '82.8%', 1200000],
            ['Implementation services', 250000, '17.2%', 250000],
            ['Total', 1450000, '100.0%', 1450000],
          ]}
        />
      </Spec>

      <Spec name="Research/Guide chip, Outline item & SEC result card" description="Select or remove a guide chip; click an outline item." column>
        <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
          {guides.map((g) => (
            <GuideChip key={g} label={g} selected={g === guide} onClick={() => setGuide(g)} onRemove={() => setGuides((list) => list.filter((x) => x !== g))} />
          ))}
          {guides.length < 2 ? (
            <button style={{ ...t('Small/Label'), color: c('accent/default'), background: 'none', border: 0, cursor: 'pointer', textDecoration: 'underline' }} onClick={() => setGuides(['ASC 606-10-55', 'ASC 842-10-15'])}>
              Reset
            </button>
          ) : null}
        </div>
        <div style={{ width: 260, display: 'flex', flexDirection: 'column', gap: 2 }}>
          {[
            { level: 1 as const, text: 'Customer options for additional goods' },
            { level: 2 as const, text: 'Material rights' },
            { level: 2 as const, text: 'Customer options for additional goods' },
            { level: 1 as const, text: 'Renewal pricing' },
          ].map((o, i) => (
            <OutlineItem key={i} level={o.level} selected={i === outline} onClick={() => setOutline(i)}>
              {o.text}
            </OutlineItem>
          ))}
        </div>
        <div style={{ width: 640 }}>
          <SecResultCard
            company="Okta, Inc."
            form="10-K"
            date="Filed Mar 6, 2026"
            snippet="…customers may purchase additional subscriptions at prices that reflect the standalone selling price, and therefore these options do not represent material rights…"
            metadata="Software — Application · Large Accelerated Filer · Period of Report Jan 31, 2026"
          />
        </div>
      </Spec>

      <Spec name="Advisor/Workflows card & Workflows/Run row" description="Drag the slider to change the run's progress." column>
        <div style={{ width: 388 }}>
          <WorkflowsCard />
        </div>
        <div style={{ width: 900, maxWidth: '100%', display: 'flex', flexDirection: 'column', gap: 8 }}>
          <WorkflowRunRow
            name="ASC 606 contract review"
            status={progress === 100 ? { tone: 'success', label: 'Completed' } : { tone: 'ai', label: 'Running' }}
            date="Dec 12, 2026, 9:41 AM"
            progress={progress}
            steps={`${Math.round((progress / 100) * 8)}/8 steps`}
          />
          <input type="range" min={0} max={100} step={25} value={progress} onChange={(e) => setProgress(Number(e.target.value))} aria-label="Run progress" style={{ width: 200 }} />
        </div>
      </Spec>

      <Spec name="ChatWindow" description="Thread, Zero (every new chat) and New conversation. Open in window steps through them here." column>
        <div style={{ height: 816, display: 'flex', borderRadius: 8, overflow: 'hidden', boxShadow: `inset 0 0 0 1px ${c('line/default')}`, alignSelf: 'flex-start' }}>
          <ChatWindow
            project={panelView === 'thread' ? 'Brightline Retail MSA review' : undefined}
            title={panelView === 'thread' ? 'Renewal option pricing' : 'New Chat'}
            view="side"
            onSwitchView={() => setPanelView((v) => (v === 'thread' ? 'zero' : v === 'zero' ? 'new' : 'thread'))}
            composer={
              <ComposerGroup projects={[{ id: 'brightline', name: 'Brightline Retail MSA review' }, { id: 'argus', name: 'Project Argus' }]} projectId={panelProject} onProjectChange={panelView === 'thread' ? undefined : setPanelProject}>
              <Composer
                width="100%"
                value={draft}
                onChange={setDraft}
                onSend={() => setDraft('')}
                placeholder={panelView === 'thread' ? 'Ask a follow-up...' : 'Type request here...'}
                auto={auto}
                onAutoChange={setAuto}
                effort={effort}
                onEffortChange={setEffort}
              />
              </ComposerGroup>
            }
          >
            {panelView === 'thread' ? (
              <>
                <UserMessage>Does the renewal option in the Brightline Retail MSA give the customer a material right?</UserMessage>
                <AdvisorMessage sources={[1, 2, 3]}>
                  Probably not. The renewal price steps up 4% a year, in line with the list price increases in the Q4 SSP benchmark review, so the option does not give Brightline a discount it could not get without the original contract. Under ASC 606-10-55-42 an option is a material right only when it provides a discount incremental to the range normally given to that class of customer. I would still document the comparison in the memo.
                </AdvisorMessage>
                <UserMessage>Draft that paragraph for the memo and flag it for Dana.</UserMessage>
                <PermissionCard title="Edit Brightline Retail MSA memo" description="The Advisor wants to rewrite 1 section of this workpaper." />
                <WorkingMessage label="Drafting the paragraph..." />
              </>
            ) : panelView === 'new' ? (
              <WorkflowsCard onRun={() => setPanelView('thread')} />
            ) : null}
          </ChatWindow>
        </div>
      </Spec>
    </>
  );
}
