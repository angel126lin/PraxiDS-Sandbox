import { useState } from 'react';
import {
  AdvisorBar,
  AdvisorButton,
  AdvisorMessage,
  AdvisorPanelHeader,
  AppBar,
  Avatar,
  Breadcrumb,
  Button,
  Checkbox,
  Chip,
  Citation,
  Composer,
  ConversationItem,
  CountBadge,
  Dialog,
  DialogFooter,
  DialogHeader,
  Dropzone,
  EmptyState,
  Field,
  FileRow,
  IconButton,
  InboxAvatar,
  InboxCard,
  InboxRow,
  Input,
  LabelChip,
  LocationCard,
  MenuGroupLabel,
  MenuItem,
  OutlinedField,
  OverviewEntryCard,
  PageHeader,
  Pager,
  PermissionCard,
  Radio,
  Segmented,
  Select,
  Sidebar,
  SidebarAccount,
  SidebarCollapse,
  SidebarItem,
  SidebarSubItem,
  SourceCard,
  Status,
  Switch,
  Tab,
  Table,
  TableCell,
  TableHeaderCell,
  TableRow,
  TextDivider,
  TriageStepTab,
  UserMessage,
  WorkingMessage,
  c,
  fx,
  t,
  type ButtonSize,
  type ButtonVariant,
  type CountTone,
  type Effort,
  type LabelTone,
  type SidebarDestination,
  type StatusTone,
  formatBytes,
} from '../ds';
import { Spec } from './Spec';
import { WorkspaceGallery } from './WorkspaceGallery';
import { ChatBarDemo, ChatHistorySample, ChatTabStates, ProjectTabStates } from './ChatBarDemo';

const variants: ButtonVariant[] = ['primary', 'secondary', 'text', 'quiet', 'danger', 'success'];
const sizes: ButtonSize[] = ['small', 'medium', 'large'];

/** Sample data from the Figma Sidebar specimen. It belongs to this example, not to the component. */
const specimenDestinations: SidebarDestination[] = [
  { id: 'home', label: 'Home', icon: 'lucide/house', group: 'Your Projects' },
  { id: 'library', label: 'Library', icon: 'lucide/book-open', group: 'Your Projects' },
  { id: 'inbox', label: 'Inbox', icon: 'lucide/inbox', group: 'Your Projects' },
  {
    id: 'repository',
    label: 'Repository',
    icon: 'lucide/shield-check',
    group: 'Your Projects',
    children: [
      { id: 'repository/overview', label: 'Overview' },
      { id: 'repository/legal', label: 'Legal' },
    ],
  },
  { id: 'reporting', label: 'Reporting', icon: 'lucide/chart-no-axes-column', group: 'Your Projects' },
  { id: 'sandbox', label: 'Sandbox', icon: 'lucide/folder', group: 'Workspaces' },
];
const longDestinations: SidebarDestination[] = [
  { id: 'home', label: 'Home', icon: 'lucide/house', group: 'Your Projects' },
  {
    id: 'repository',
    label: 'Repository of executed agreements',
    icon: 'lucide/shield-check',
    group: 'Your Projects',
    children: [{ id: 'repository/legal', label: 'Legal and regulatory correspondence' }],
  },
  { id: 'emea', label: 'EMEA Revenue Recognition Review 2026', icon: 'lucide/folder', group: 'Workspaces shared with your organization' },
];

export function ComponentsPage() {
  const [sw, setSw] = useState(true);
  const [check, setCheck] = useState(true);
  const [radio, setRadio] = useState('a');
  const [seg, setSeg] = useState('table');
  const [sel, setSel] = useState('table');
  const [tab, setTab] = useState('queries');
  const [dialog, setDialog] = useState(false);
  const [page, setPage] = useState(0);
  const [files, setFiles] = useState<File[]>([]);
  const [draft, setDraft] = useState('');
  const [auto, setAuto] = useState(false);
  const [effort, setEffort] = useState<Effort>('standard');
  const [step, setStep] = useState(0);
  const [navCollapsed, setNavCollapsed] = useState(false);
  const [navCurrent, setNavCurrent] = useState('');
  const [longCurrent, setLongCurrent] = useState('repository/legal');
  const [openChat, setOpenChat] = useState<string | null>('3');

  return (
    <div style={{ padding: '32px 48px 96px', maxWidth: 1280 }}>
      <h1 style={{ ...t('Title/Page'), color: c('text/default'), margin: '0 0 8px' }}>Components</h1>
      <p style={{ ...t('Body/Default'), color: c('text/secondary'), margin: 0 }}>Every component set from the Figma Components page, built on MUI. All of them are live: click, type and toggle.</p>

      <h2 style={{ ...t('Title/Section'), color: c('text/default'), margin: '32px 0 0' }}>Buttons</h2>
      <Spec name="Button" description="Primary = contained (accent), Secondary = outlined, Text, Quiet = text in text-2, Danger, Success. Small 28 / Medium 32 / Large 38." column>
        {variants.map((v) => (
          <div key={v} style={{ display: 'flex', gap: 16, alignItems: 'center' }}>
            <span style={{ ...t('Small/Caption'), color: c('text/tertiary'), width: 72 }}>{v}</span>
            {sizes.map((s) => (
              <Button key={s} variant={v} size={s} startIcon="add">
                Button
              </Button>
            ))}
            <Button variant={v} startIcon="add" disabled>
              Button
            </Button>
          </div>
        ))}
      </Spec>
      <Spec name="Advisor button" description="Blue means the Advisor: the only button that wears --ai.">
        <AdvisorButton />
        <AdvisorButton disabled />
      </Spec>
      <Spec name="Icon button" description="Ghost for toolbars and rows; Outlined beside a field. 16px glyph in text-label.">
        <IconButton icon="more_vert" label="More" />
        <IconButton icon="more_vert" label="More" disabled />
        <IconButton icon="add" label="Add" variant="outlined" />
        <IconButton icon="add" label="Add" variant="outlined" disabled />
        <IconButton icon="more_vert" label="More" size="medium" />
        <IconButton icon="add" label="Add" size="medium" variant="outlined" />
        <IconButton icon="view_sidebar" label="Toggle" active />
      </Spec>

      <h2 style={{ ...t('Title/Section'), color: c('text/default'), margin: '32px 0 0' }}>Navigation</h2>
      <Spec name="Sidebar" description="210px, or 44px collapsed. Hover is live and keeps the 210px width. The first one toggles; the second stays collapsed; the third has long labels and an open sub-list. Height comes from the container.">
        {[
          { id: 'live', collapsed: navCollapsed, toggle: () => setNavCollapsed((v) => !v), destinations: specimenDestinations, current: navCurrent, go: setNavCurrent, account: { name: 'Karl', organization: 'smoke-tests' } },
          { id: 'collapsed', collapsed: true, toggle: undefined, destinations: specimenDestinations, current: navCurrent, go: setNavCurrent, account: { name: 'Karl', organization: 'smoke-tests' } },
          { id: 'long', collapsed: false, toggle: undefined, destinations: longDestinations, current: longCurrent, go: setLongCurrent, account: { name: 'Alexandria Montgomery-Featherstonehaugh', organization: 'Brightline Retail Holdings International' } },
        ].map((s) => (
          <div key={s.id} data-sidebar={s.id} style={{ height: 480, backgroundColor: c('bg/surface'), boxShadow: `0 0 0 1px ${c('line/default')}` }}>
            <Sidebar current={s.current} onNavigate={s.go} destinations={s.destinations} account={s.account} collapsed={s.collapsed} onToggleCollapsed={s.toggle} />
          </div>
        ))}
      </Spec>
      <Spec name="SidebarCollapse" description="30px control with a 14px glyph. The Sidebar header uses its own 28px form with a 16px glyph.">
        <SidebarCollapse />
        <SidebarCollapse collapsed />
      </Spec>
      <Spec name="Sidebar/Item & Sub item">
        <div style={{ width: 167, display: 'flex', flexDirection: 'column', gap: 2 }}>
          <SidebarItem icon="lucide/book-open" label="Library" />
          <SidebarItem icon="lucide/book-open" label="Library" selected />
          <SidebarItem icon="lucide/shield-check" label="Repository" expandable />
          <div style={{ paddingLeft: 25, display: 'flex', flexDirection: 'column' }}>
            <SidebarSubItem label="Overview" />
            <SidebarSubItem label="Overview" selected />
          </div>
        </div>
      </Spec>
      <Spec name="Avatar & Sidebar/Account">
        <Avatar initials="K" />
        <Avatar initials="K" size={32} />
        <div style={{ width: 193 }}>
          <SidebarAccount name="Karl" organization="smoke-tests" />
        </div>
      </Spec>
      <Spec name="Tab" description="Underline tab (13.5px). Selected = text + 2px accent underline.">
        <div style={{ display: 'flex', borderBottom: `1px solid ${c('line/input')}` }}>
          {['queries', 'results', 'history'].map((v) => (
            <Tab key={v} label={v[0].toUpperCase() + v.slice(1)} selected={tab === v} onClick={() => setTab(v)} />
          ))}
        </div>
      </Spec>
      <Spec name="Conversation item">
        <div style={{ width: 251, display: 'flex', flexDirection: 'column', gap: 2 }}>
          <ConversationItem title="New conversation" />
          <ConversationItem title="New conversation" selected />
        </div>
      </Spec>

      <h2 style={{ ...t('Title/Section'), color: c('text/default'), margin: '32px 0 0' }}>Inputs & data display</h2>
      <Spec name="Input">
        <Input placeholder="Search" sx={{ width: 280 }} />
        <Input placeholder="Search" size="large" sx={{ width: 280 }} />
        <Input placeholder="Plain field" icon={null} sx={{ width: 280 }} />
      </Spec>
      <Spec name="Select (compact)">
        <Select value={sel} onChange={setSel} options={[{ value: 'table', label: 'Table' }, { value: 'board', label: 'Board' }]} />
      </Spec>
      <Spec name="Switch / Checkbox / Radio" description="Switch On = --control (deep blue), never --ai or --accent.">
        <Switch checked={sw} onChange={setSw} label="Auto" />
        <Switch checked={false} />
        <Checkbox checked={check} onChange={setCheck} label="Label" />
        <Checkbox checked={false} indeterminate label="Indeterminate" />
        <Radio checked={radio === 'a'} onChange={() => setRadio('a')} name="r" label="Option A" />
        <Radio checked={radio === 'b'} onChange={() => setRadio('b')} name="r" label="Option B" />
      </Spec>
      <Spec name="Chip / Segmented">
        <Chip label="All" />
        <Chip label="Inbox · 0" selected />
        <Segmented value={seg} onChange={setSeg} options={[{ value: 'table', label: 'Table' }, { value: 'board', label: 'Board' }]} aria-label="View" />
      </Spec>
      <Spec name="Divider/Text & Breadcrumb">
        <div style={{ width: 356 }}>
          <TextDivider />
        </div>
        <Breadcrumb items={[{ label: 'Reporting', onClick: () => {} }, { label: 'Queries' }]} />
      </Spec>
      <Spec name="Page header" column>
        <PageHeader title="Reporting" description="Reusable queries over your organization’s documents." action={<Button startIcon="add">New query</Button>} />
      </Spec>
      <Spec name="Table" column>
        <div style={{ borderRadius: 8, overflow: 'hidden', boxShadow: `inset 0 0 0 1px ${c('line/default')}` }}>
          <Table
            head={
              <>
                <TableHeaderCell sort="asc">Name</TableHeaderCell>
                <TableHeaderCell sort="inactive">Owner</TableHeaderCell>
                <TableHeaderCell>Status</TableHeaderCell>
                <TableHeaderCell align="right" sort="inactive">Rows</TableHeaderCell>
              </>
            }
          >
            <TableRow>
              <TableCell type="title" description="No description">Lease register</TableCell>
              <TableCell type="secondary">Karl</TableCell>
              <TableCell><Status tone="success">On Track</Status></TableCell>
              <TableCell type="numeric">1,204</TableCell>
            </TableRow>
            <TableRow>
              <TableCell type="title" description="Quarterly">Revenue contracts</TableCell>
              <TableCell type="muted">—</TableCell>
              <TableCell><Status tone="warning">Update Due</Status></TableCell>
              <TableCell type="numeric">88</TableCell>
            </TableRow>
          </Table>
          <div style={{ display: 'flex', justifyContent: 'flex-end', padding: '8px 12px' }}>
            <Pager page={page} total={112} onPageChange={setPage} />
          </div>
        </div>
      </Spec>
      <Spec name="App bar" column>
        <AppBar title="Triage" />
        <AppBar title="Triage" type="session" actions={<><Button variant="text" size="small">New session</Button><Button variant="text" size="small">Past sessions</Button></>} />
      </Spec>

      <h2 style={{ ...t('Title/Section'), color: c('text/default'), margin: '32px 0 0' }}>Overlays & forms</h2>
      <Spec name="Dialog" description="bg/raised, radius/lg, Elevation/3 with Dialog/Header and Dialog/Footer.">
        <div style={{ width: 560, borderRadius: 8, backgroundColor: c('bg/raised'), boxShadow: fx('Elevation/3 Dialog') }}>
          <DialogHeader title="Dialog title" subtitle="A sentence that says what this dialog is for." onClose={() => {}} />
          <DialogFooter onCancel={() => {}} primary={{ label: 'Create' }} />
        </div>
        <Button variant="secondary" onClick={() => setDialog(true)}>Open a live dialog</Button>
        <Dialog open={dialog} onClose={() => setDialog(false)} title="Upload contract" subtitle="Add files to Contracts." footer={{ helper: files.length ? `${files.length} file(s)` : 'No files chosen', onCancel: () => setDialog(false), primary: { label: 'Upload', disabled: !files.length, onClick: () => setDialog(false) } }}>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
            <Dropzone onFiles={(f) => setFiles((x) => [...x, ...f])} />
            {files.map((f, i) => (
              <FileRow key={i} name={f.name} size={formatBytes(f.size)} onRemove={() => setFiles((x) => x.filter((_, j) => j !== i))} />
            ))}
          </div>
        </Dialog>
      </Spec>
      <Spec name="Menu">
        <ul style={{ width: 240, margin: 0, padding: '4px 0', backgroundColor: c('bg/raised'), borderRadius: 6, boxShadow: `${fx('Elevation/2 Menu')}, inset 0 0 0 1px ${c('line/default')}` }}>
          <MenuGroupLabel>Group</MenuGroupLabel>
          <MenuItem icon="description">Menu item</MenuItem>
          <MenuItem icon="description" selected>Menu item</MenuItem>
          <MenuItem icon="delete" danger>Menu item</MenuItem>
        </ul>
      </Spec>
      <Spec name="Field" description="Label above (Small/Label strong), 32px box, optional helper.">
        <div style={{ width: 320, display: 'flex', flexDirection: 'column', gap: 16 }}>
          <Field label="Label" placeholder="Value" />
          <Field label="Label" kind="select" value="" placeholder="Choose…" options={[{ value: 'q', label: 'Quarterly' }, { value: 'm', label: 'Monthly' }]} onChange={() => {}} />
          <Field label="Label" kind="textarea" placeholder="Value" helper="Optional helper text." />
        </div>
        <div style={{ width: 320, display: 'flex', flexDirection: 'column', gap: 16 }}>
          <OutlinedField label="Update frequency" defaultValue="Quarterly" />
          <OutlinedField label="Update frequency" kind="select" defaultValue="Quarterly" />
          <OutlinedField label="Due date" kind="date" />
          <OutlinedField label="Notes" kind="textarea" placeholder="Value" />
        </div>
      </Spec>
      <Spec name="Count badge">
        {(['neutral', 'accent', 'auth', 'orange', 'teal', 'ai', 'danger'] as CountTone[]).map((tone) => (
          <CountBadge key={tone} tone={tone} count={12} />
        ))}
      </Spec>
      <Spec name="Status">
        {(['success', 'warning', 'danger', 'neutral', 'info', 'ai'] as StatusTone[]).map((tone) => (
          <Status key={tone} tone={tone}>{tone}</Status>
        ))}
      </Spec>
      <Spec name="Label chip" description="ref/* identity ramp. Tint 8%, border 30%.">
        {(['purple', 'green', 'orange', 'teal', 'red', 'neutral'] as LabelTone[]).map((tone) => (
          <LabelChip key={tone} tone={tone}>Reassessment</LabelChip>
        ))}
      </Spec>
      <Spec name="Empty state">
        <div style={{ width: 480, boxShadow: `inset 0 0 0 1px ${c('line/soft')}`, borderRadius: 8 }}>
          <EmptyState title="Nothing in Contracts yet" description="Upload a contract to get started." action={{ label: 'Upload', startIcon: 'upload' }} />
        </div>
      </Spec>

      <h2 style={{ ...t('Title/Section'), color: c('text/default'), margin: '32px 0 0' }}>Shell & patterns</h2>
      <Spec name="Composer" description="Send is disabled until there is text.">
        <Composer value={draft} onChange={setDraft} onSend={() => setDraft('')} auto={auto} onAutoChange={setAuto} effort={effort} onEffortChange={setEffort} />
      </Spec>
      <Spec name="Library/Source card">
        {(['authoritative', 'interpretive', 'sec'] as const).map((s) => (
          <div key={s} style={{ width: 297 }}>
            <SourceCard source={s} />
          </div>
        ))}
      </Spec>
      <Spec name="Triage/Inbox card & Repository/Location card">
        <div style={{ width: 386 }}>
          <InboxCard name="Revenue Contracts" initials="RC" stages={[{ label: 'Inbox', count: 0 }, { label: 'Classify + Extract', count: 0 }, { label: 'Grouping', count: 0 }, { label: 'Dispatch', count: 0 }]} />
        </div>
        <div style={{ width: 282 }}>
          <LocationCard title="Legal" meta="2 documents · 2 updated in the last 30 days" recent={[{ name: 'triage-fictional-agreement', date: 'Dec 13, 2026' }, { name: 'BuyerCo - Board Consent', date: 'Dec 13, 2026' }]} views={['All']} />
        </div>
        <div style={{ width: 283 }}>
          <OverviewEntryCard name="Projects" views={['All', 'Active', 'Signed off', 'Mine']} />
        </div>
      </Spec>

      <h2 style={{ ...t('Title/Section'), color: c('text/default'), margin: '32px 0 0' }}>Triage, workspaces & Advisor</h2>
      <Spec name="Triage/Step tab" column>
        <div role="tablist" style={{ display: 'flex', alignItems: 'center', backgroundColor: c('bg/app'), borderBottom: `1px solid ${c('line/default')}` }}>
          {[
            { icon: 'inbox', title: 'Inbox', tone: 'accent' },
            { icon: 'checklist', title: 'Classify + Extract', tone: 'auth' },
            { icon: 'folder_copy', title: 'Grouping', tone: 'orange' },
            { icon: 'send', title: 'Dispatch', tone: 'teal' },
          ].map((s, i) => (
            <TriageStepTab key={s.title} icon={s.icon as never} title={s.title} caption="12 documents" count={12} tone={s.tone as CountTone} selected={step === i} onClick={() => setStep(i)} />
          ))}
        </div>
      </Spec>
      <Spec name="ChatTab" description="One chat on the chat bar. Hover for Hide. On Figma's Sandbox page, not on Components yet.">
        <ChatTabStates />
      </Spec>
      <Spec name="ProjectTab" description="Groups a project's chats, even when there's only one. Hover a collapsed tab for its count.">
        <ProjectTabStates />
      </Spec>
      <Spec name="Chat bar" column description="Live. Drag tabs to reorder; a project's chats stay inside it. At most 10 chats show; the last one is hidden and stays in Chat history.">
        <ChatBarDemo />
      </Spec>
      <Spec name="Chat history">
        <ChatHistorySample />
      </Spec>
      <Spec name="Advisor bar" column>
        <AdvisorBar
          chats={[
            { id: '1', name: 'Lease modification under ASC 842', view: 'docked', scope: 'project' },
            { id: '2', name: 'Revenue', view: 'side', scope: 'everything' },
            { id: '3', name: 'Lease review 2026', view: 'docked', scope: 'project' },
          ]}
          openChatId={openChat}
          onChatClick={(id) => setOpenChat((x) => (x === id ? null : id))}
        />
      </Spec>
      <Spec name="Advisor panel/Header & messages" column>
        <div style={{ width: 400, display: 'flex', flexDirection: 'column', borderRadius: 8, overflow: 'hidden', boxShadow: `inset 0 0 0 1px ${c('line/default')}` }}>
          <AdvisorPanelHeader project="Lease review 2026" title="Lease modification under ASC 842" view="docked" />
          <AdvisorPanelHeader project="Lease review 2026" title="Lease modification under ASC 842" view="side" />
          <div style={{ display: 'flex', flexDirection: 'column', gap: 16, padding: 10 }}>
            <UserMessage>What changes if the lease is modified to add a second floor?</UserMessage>
            <AdvisorMessage sources={[1, 2, 3]}>A modification that grants an additional right of use is a separate contract when the price increases by the standalone price. <Citation n={1} /></AdvisorMessage>
            <WorkingMessage />
            <PermissionCard title="Edit Lease memo" description="The Advisor wants to rewrite 2 paragraphs in section 3." />
          </div>
        </div>
      </Spec>
      <Spec name="Inbox/Avatar & Inbox/Row">
        <InboxAvatar kind="advisor" />
        <InboxAvatar kind="person" initials="AN" />
        <InboxAvatar kind="glyph" icon="inbox" />
        <div style={{ width: 340 }}>
          <InboxRow avatar={{ kind: 'person', initials: 'AN' }} title="Ana commented on Lease review" age="2h" preview="Have a look at section 3." unread />
          <InboxRow avatar={{ kind: 'advisor' }} title="The Advisor finished a draft" age="1d" preview="Lease memo is ready." selected />
        </div>
      </Spec>

      <WorkspaceGallery />
    </div>
  );
}
