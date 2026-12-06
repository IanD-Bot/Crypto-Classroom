import type { CitedFigure, RsaSizeRow } from '../lib/rsaSizeEstimates';
import { RSA_SIZE_ROWS } from '../lib/rsaSizeEstimates';

function FigureCell({ figure }: { figure: CitedFigure }) {
  return (
    <td>
      <p className="estimate-label">{figure.label}</p>
      <p>{figure.text}</p>
      <p className="estimate-cite">
        {figure.sources.map((source, index) => (
          <span key={source.url}>
            {index > 0 ? ', ' : null}
            <a href={source.url}>{source.docNumber ?? source.title}</a>
          </span>
        ))}
      </p>
    </td>
  );
}

export function RsaSizeEstimateTable({ rows = RSA_SIZE_ROWS }: { rows?: readonly RsaSizeRow[] }) {
  return (
    <div
      className="estimate-table-wrap"
      role="region"
      aria-label="RSA key size estimates (scrolls sideways if the window is narrow)"
      tabIndex={0}
    >
      <table className="estimate-table">
        <caption>
          Published estimates and current NIST status for 1024-, 2048-, 3072-, and 4096-bit RSA.
          Time and security-strength figures are estimates, not measurements, except where a cell
          says that the cited sources do not publish a figure.
        </caption>
        <thead>
          <tr>
            <th scope="col">RSA modulus size</th>
            <th scope="col">Estimated security strength</th>
            <th scope="col">Current NIST approval status</th>
            <th scope="col">Published work or time estimate</th>
          </tr>
        </thead>
        <tbody>
          {rows.map((row) => (
            <tr key={row.bits}>
              <th scope="row">{row.bits} bits</th>
              <FigureCell figure={row.securityStrength} />
              <FigureCell figure={row.approvalStatus} />
              <FigureCell figure={row.workEstimate} />
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
