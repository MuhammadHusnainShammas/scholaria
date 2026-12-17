import {
  ArrowLeft,
  BookOpen,
  Briefcase,
  Check,
  Clock,
  Copy,
  ExternalLink,
  FolderGit2,
  Mail,
  MapPin,
  Send,
} from "lucide-react";
import { useState } from "react";
import { Link, NavLink, useParams } from "react-router-dom";
import DashboardsLayout from "../../components/layouts/DashboardLayout";
import Pfp from "../../components/shared/Pfp";
import SegmentedSwitch, {
  type SegmentedSwitchOption,
} from "../../components/shared/SegmentedSwitch";
import { teachers } from "../../dummyData/teachers";
import type { TeacherFeaturedProject } from "../../types/teacher";

type ShowcaseTab = "publications" | "projects";

const PROJECT_STATUS_CLASSES: Record<
  TeacherFeaturedProject["status"],
  string
> = {
  Completed: "bg-success/10 text-success",
  Ongoing: "bg-main/10 text-main",
  "Past FYP": "bg-bg text-heading",
};

export default function TeacherProfile() {
  const { teacherId } = useParams();
  const [copiedEmail, setCopiedEmail] = useState(false);
  const [activeTab, setActiveTab] = useState<ShowcaseTab>("publications");

  // TODO (Backend Integration): Replace dummyData lookup with GET /api/teachers/:teacherId.
  // What it does: Loads a single faculty member's full profile by route param.
  // Expects: Teacher object with optional bio, designation, email, office, officeHours,
  // researchInterests[], publications[], featuredProjects[], and links.
  const teacher = teachers.find((item) => item._id === teacherId);

  if (!teacher) {
    return (
      <DashboardsLayout role="STUDENT">
        <div className="card py-16 text-center">
          <h2 className="text-xl font-semibold">Teacher not found</h2>
          <p className="text-text mt-2 text-sm">
            The requested faculty profile could not be found.
          </p>

          <NavLink
            to="/student/teachers"
            className="btn mt-4 inline-flex items-center gap-2"
          >
            <ArrowLeft size={16} />
            Back to Teachers
          </NavLink>
        </div>
      </DashboardsLayout>
    );
  }

  const availableSlots = Math.max(0, teacher.maxFypSlots - teacher.usedFypSlots);
  const isAvailable = availableSlots > 0;
  const usedPercentage =
    teacher.maxFypSlots > 0
      ? Math.min(100, Math.round((teacher.usedFypSlots / teacher.maxFypSlots) * 100))
      : 100;

  // const publicationCount = teacher.publications?.length ?? 0;
  // const projectCount = teacher.featuredProjects?.length ?? 0;

  const showcaseOptions: SegmentedSwitchOption<ShowcaseTab>[] = [
    {
      value: "publications",
      label: `Published Literature & Research`,
    },
    {
      value: "projects",
      label: `Featured Projects`,
    },
  ];

  const handleCopyEmail = () => {
    if (!teacher.email) return;
    navigator.clipboard?.writeText(teacher.email);
    setCopiedEmail(true);
    window.setTimeout(() => setCopiedEmail(false), 1500);
  };

  return (
    <DashboardsLayout role="STUDENT">
      <div className="flex flex-col gap-4">
        {/* Top Navigation */}
        <div>
          <NavLink
            to="/student/teachers"
            className="text-text hover:text-heading inline-flex items-center gap-2 text-sm font-medium transition-colors"
          >
            <ArrowLeft size={16} />
            Back to Teachers
          </NavLink>
        </div>

        {/* Profile Hero Card */}
        <section className="card flex flex-col gap-4 p-8 sm:flex-row sm:items-center">
          <Pfp
            name={teacher.name}
            src={teacher.profilePicture}
            className="size-20 shrink-0 text-lg"
          />

          <div className="flex flex-col gap-2">
            <div>
              <h1 className="text-2xl">{teacher.name}</h1>
              <p className="text-text mt-1 text-sm">
                {teacher.designation
                  ? `${teacher.designation} • ${teacher.department}`
                  : teacher.department}
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              {teacher.specialization.map((item) => (
                <span key={item} className="tag px-2! py-1! text-xs">
                  {item}
                </span>
              ))}
            </div>
          </div>
        </section>

        {/* Responsive 2-Column Content */}
        <div className="grid grid-cols-1 items-start gap-4 lg:grid-cols-3">
          {/* Main Content (2 columns on desktop) */}
          <div className="flex flex-col gap-4 lg:col-span-2">
            {/* About / Bio */}
            <section className="card flex flex-col gap-4">
              <div className="flex items-center gap-2">
                <Briefcase size={18} className="text-main" />
                <h2 className="text-lg">About</h2>
              </div>

              <p className="text-text text-sm leading-relaxed">
                {teacher.bio ??
                  `${teacher.name} is a faculty member in the ${teacher.department} department supervising Final Year Projects in ${teacher.specialization.join(", ")}.`}
              </p>

              {teacher.researchInterests &&
                teacher.researchInterests.length > 0 && (
                  <div className="border-border flex flex-col gap-2 border-t pt-4">
                    <h3 className="text-sm">Research Interests</h3>
                    <div className="flex flex-wrap gap-2">
                      {teacher.researchInterests.map((interest) => (
                        <span key={interest} className="tag px-2! py-1! text-xs">
                          {interest}
                        </span>
                      ))}
                    </div>
                  </div>
                )}
            </section>

            {/* Published Literature & Featured Projects (Single Card with Switcher) */}
            <section className="card flex flex-col gap-4">
              <SegmentedSwitch
                options={showcaseOptions}
                activeValue={activeTab}
                onChange={setActiveTab}
              />

              {activeTab === "publications" ? (
                <div className="flex flex-col gap-4">
                  <div className="flex items-center gap-2">
                    <BookOpen size={18} className="text-main" />
                    <h2 className="text-lg">Published Literature & Research</h2>
                  </div>

                  {teacher.publications && teacher.publications.length > 0 ? (
                    <div className="flex flex-col gap-2">
                      {teacher.publications.map((pub) => (
                        <article
                          key={pub._id}
                          className="border-border flex flex-col gap-2 rounded-xl border p-4"
                        >
                          <div className="flex items-start justify-between gap-2">
                            <div className="flex flex-col gap-1">
                              <h3 className="text-sm font-semibold">
                                {pub.title}
                              </h3>
                              <p className="text-text text-xs">
                                <span className="text-heading font-medium">
                                  {pub.venue}
                                </span>{" "}
                                • {pub.year}
                                {pub.coAuthors ? ` • ${pub.coAuthors}` : ""}
                              </p>
                            </div>

                            {pub.url && (
                              <a
                                href={pub.url}
                                target="_blank"
                                rel="noopener noreferrer"
                                title="Open publication link"
                                aria-label={`Open ${pub.title}`}
                                className="border-border bg-card text-heading hover:bg-bg inline-flex shrink-0 items-center justify-center rounded-lg border p-2 transition-colors"
                              >
                                <ExternalLink size={14} />
                              </a>
                            )}
                          </div>

                          {pub.summary && (
                            <p className="text-text text-xs leading-relaxed">
                              {pub.summary}
                            </p>
                          )}
                        </article>
                      ))}
                    </div>
                  ) : (
                    <p className="text-text bg-bg rounded-xl p-4 text-sm">
                      No published literature listed yet.
                    </p>
                  )}
                </div>
              ) : (
                <div className="flex flex-col gap-4">
                  <div className="flex items-center gap-2">
                    <FolderGit2 size={18} className="text-main" />
                    <h2 className="text-lg">Featured Projects</h2>
                  </div>

                  {teacher.featuredProjects &&
                  teacher.featuredProjects.length > 0 ? (
                    <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                      {teacher.featuredProjects.map((project) => (
                        <article
                          key={project._id}
                          className="border-border flex flex-col justify-between gap-4 rounded-xl border p-4"
                        >
                          <div className="flex flex-col gap-2">
                            <div className="flex items-start justify-between gap-2">
                              <h3 className="text-sm font-semibold">
                                {project.title}
                              </h3>
                              <span
                                className={`shrink-0 rounded-lg px-2 py-1 text-xs font-semibold ${
                                  PROJECT_STATUS_CLASSES[project.status]
                                }`}
                              >
                                {project.status}
                              </span>
                            </div>

                            <p className="text-text text-xs leading-relaxed">
                              {project.description}
                            </p>
                          </div>

                          <div className="flex flex-wrap items-center justify-between gap-2">
                            <div className="flex flex-wrap gap-1">
                              {project.tags.map((tag) => (
                                <span
                                  key={tag}
                                  className="tag px-2! py-1! text-xs"
                                >
                                  {tag}
                                </span>
                              ))}
                            </div>
                            <span className="text-text text-xs font-medium">
                              {project.year}
                            </span>
                          </div>
                        </article>
                      ))}
                    </div>
                  ) : (
                    <p className="text-text bg-bg rounded-xl p-4 text-sm">
                      No featured projects showcased yet.
                    </p>
                  )}
                </div>
              )}
            </section>
          </div>

          {/* Sticky Sidebar (1 column on desktop) */}
          <aside className="flex flex-col gap-4 lg:sticky lg:top-8">
            {/* FYP Slots & Primary CTA */}
            <section className="card flex flex-col gap-4">
              <div className="flex items-center justify-between gap-2">
                <h2 className="text-base">Supervision Availability</h2>
                <span
                  className={`rounded-lg px-2 py-1 text-xs font-semibold ${
                    isAvailable
                      ? "bg-success/10 text-success"
                      : "bg-danger/10 text-danger"
                  }`}
                >
                  {isAvailable ? "Accepting FYP" : "Slots Full"}
                </span>
              </div>

              <div className="flex flex-col gap-2">
                <div className="flex items-center justify-between text-xs">
                  <span className="text-text">Remaining Capacity</span>
                  <span className="text-heading font-semibold">
                    {availableSlots} of {teacher.maxFypSlots} slots available
                  </span>
                </div>
                <div className="bg-border h-2 w-full overflow-hidden rounded-full">
                  <div
                    className={`h-full rounded-full ${
                      isAvailable ? "bg-success" : "bg-danger"
                    }`}
                    style={{ width: `${usedPercentage}%` }}
                  />
                </div>
              </div>

              {isAvailable ? (
                <Link
                  to={`/student/proposals/new?supervisor=${teacher._id}`}
                  className="btn w-full text-sm font-semibold"
                >
                  <Send size={15} />
                  Propose FYP to This Supervisor
                </Link>
              ) : (
                <div className="flex flex-col gap-2">
                  <button
                    type="button"
                    disabled
                    title="This supervisor has no available FYP slots"
                    className="bg-bg text-text border-border inline-flex w-full cursor-not-allowed items-center justify-center gap-2 rounded-lg border px-4 py-2 text-sm font-semibold opacity-75"
                  >
                    <Send size={15} />
                    Propose FYP to This Supervisor
                  </button>
                  <p className="text-danger text-xs">
                    All supervision slots are currently filled for this cycle.
                  </p>
                </div>
              )}
            </section>

            {/* Contact & Office Info */}
            <section className="card flex flex-col gap-4">
              <h2 className="text-base">Contact & Office Hours</h2>

              <div className="flex flex-col gap-4 text-sm">
                <div className="flex items-start justify-between gap-2">
                  <div className="flex min-w-0 items-start gap-2">
                    <Mail size={16} className="text-main mt-0.5 shrink-0" />
                    <div className="min-w-0">
                      <p className="text-text text-xs">Email</p>
                      <p className="text-heading truncate text-sm font-medium">
                        {teacher.email ?? "Not provided"}
                      </p>
                    </div>
                  </div>

                  {teacher.email && (
                    <button
                      type="button"
                      onClick={handleCopyEmail}
                      title="Copy email address"
                      className="border-border bg-card text-heading hover:bg-bg inline-flex shrink-0 cursor-pointer items-center gap-1 rounded-lg border px-2 py-1 text-xs font-medium transition-colors"
                    >
                      {copiedEmail ? (
                        <>
                          <Check size={12} className="text-success" />
                          Copied!
                        </>
                      ) : (
                        <>
                          <Copy size={12} />
                          Copy
                        </>
                      )}
                    </button>
                  )}
                </div>

                <div className="flex items-start gap-2">
                  <MapPin size={16} className="text-main mt-0.5 shrink-0" />
                  <div>
                    <p className="text-text text-xs">Office / Room</p>
                    <p className="text-heading text-sm font-medium">
                      {teacher.office ?? "Department Faculty Office"}
                    </p>
                  </div>
                </div>

                <div className="flex items-start gap-2">
                  <Clock size={16} className="text-main mt-0.5 shrink-0" />
                  <div>
                    <p className="text-text text-xs">Office Hours</p>
                    <p className="text-heading text-sm font-medium">
                      {teacher.officeHours ?? "By appointment"}
                    </p>
                  </div>
                </div>
              </div>

              {teacher.links &&
                (teacher.links.googleScholar ||
                  teacher.links.github ||
                  teacher.links.linkedin) && (
                  <div className="border-border flex flex-wrap gap-2 border-t pt-4">
                    {teacher.links.googleScholar && (
                      <a
                        href={teacher.links.googleScholar}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="border-border bg-card text-heading hover:bg-bg inline-flex items-center gap-1 rounded-lg border px-2 py-1 text-xs font-medium transition-colors"
                      >
                        Google Scholar
                        <ExternalLink size={12} />
                      </a>
                    )}
                    {teacher.links.github && (
                      <a
                        href={teacher.links.github}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="border-border bg-card text-heading hover:bg-bg inline-flex items-center gap-1 rounded-lg border px-2 py-1 text-xs font-medium transition-colors"
                      >
                        GitHub
                        <ExternalLink size={12} />
                      </a>
                    )}
                    {teacher.links.linkedin && (
                      <a
                        href={teacher.links.linkedin}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="border-border bg-card text-heading hover:bg-bg inline-flex items-center gap-1 rounded-lg border px-2 py-1 text-xs font-medium transition-colors"
                      >
                        LinkedIn
                        <ExternalLink size={12} />
                      </a>
                    )}
                  </div>
                )}
            </section>
          </aside>
        </div>
      </div>
    </DashboardsLayout>
  );
}
