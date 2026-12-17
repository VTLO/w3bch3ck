import colors from 'styles/colors';
import { Card } from 'components/Form/Card';
import Row from 'components/Form/Row';

const cardStyles = `
span.val {
  &.up { color: ${colors.success}; }
  &.down { color: ${colors.danger}; }
}
`;

const pick = (d: Record<string, string>, ...keys: string[]) => keys.map(k => d[k]).find(Boolean);

const DomainLookupCard = (props: { data: any, title: string, actionButtons: any }): JSX.Element => {
  // Registry record first; the registrar's record fills in anything the registry omits.
  const d: Record<string, string> = { ...(props.data.registrarData || {}), ...(props.data.registryData || {}) };
  const registrar = pick(d, 'Registrar', 'Sponsoring_Registrar', 'registrar');
  const rows: [string, string | undefined][] = [
    ['Registered Domain', pick(d, 'Domain_Name', 'domain', 'Domain') || props.data.domain],
    ['Creation Date', pick(d, 'Creation_Date', 'Created', 'created', 'Registered_on', 'Registration_Time')],
    ['Updated Date', pick(d, 'Updated_Date', 'Last_Modified', 'changed', 'last_modified', 'Last_updated')],
    ['Registry Expiry Date', pick(d, 'Registry_Expiry_Date', 'Registrar_Registration_Expiration_Date', 'Expiry_Date', 'Expiration_Date', 'expires', 'paid_till')],
    ['Domain Status', pick(d, 'Domain_Status', 'Status', 'status', 'state')],
    ['Name Servers', pick(d, 'Name_Server', 'nserver', 'Nameservers', 'Name_servers')],
    ['Registrant Organization', pick(d, 'Registrant_Organization', 'Registrant_Organisation', 'org')],
    ['Registrant Country', pick(d, 'Registrant_Country', 'country')],
    ['DNSSEC', pick(d, 'DNSSEC', 'dnssec')],
    ['Registry Domain ID', d.Registry_Domain_ID],
    ['Registrar IANA ID', d.Registrar_IANA_ID],
    ['WHOIS Server', props.data.registryServer],
  ];
  return (
    <Card heading={props.title} actionButtons={props.actionButtons} styles={cardStyles}>
      {rows.slice(0, 7).map(([l, v]) => v && <Row key={l} lbl={l} val={v} />)}
      {registrar && <Row lbl="" val="">
        <span className="lbl">Registrar</span>
        <span className="val">{d.Registrar_URL ? <a href={/^https?:/.test(d.Registrar_URL) ? d.Registrar_URL : `https://${d.Registrar_URL}`} target="_blank" rel="noreferrer">{registrar}</a> : registrar}</span>
      </Row>}
      {rows.slice(7).map(([l, v]) => v && <Row key={l} lbl={l} val={v} />)}
    </Card>
  );
}

export default DomainLookupCard;
