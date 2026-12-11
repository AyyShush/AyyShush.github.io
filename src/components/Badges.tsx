import type { Project } from '../content';

const STATUS: Record<Project['status'], string> = {
  active: 'Active',
  'in-development': 'In development',
  archived: 'Archived',
};

export function ProjectBadges({ project }: { project: Project }) {
  return (
    <span className="badges">
      <span className={`badge badge-${project.status}`}>{STATUS[project.status]}</span>
      {!project.confirmed && (
        <span className="badge badge-draft" title="Wording not yet confirmed by Aayush">
          Unconfirmed
        </span>
      )}
    </span>
  );
}
