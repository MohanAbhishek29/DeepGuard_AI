import React from 'react';
import { TEAM_MEMBERS } from '../../data/teamData';

export default function TeamSection() {
  return (
    <section className="team-sec" id="team">
      <div className="page-wrap">
        <div className="sec-head">
          <span className="sec-label">Section 03</span>
          <h2 className="sec-title">Research Team</h2>
          <p className="sec-desc">
            B.Tech Computer Science &amp; Engineering · VNR Vignana Jyothi Institute of Engineering &amp; Technology (VNRVJIET) · Capstone Project 2026
          </p>
        </div>

        <div className="team-grid">
          {TEAM_MEMBERS.map((member, idx) => (
            <div
              key={idx}
              className={`team-card ${member.isLead ? 'team-lead' : ''}`}
            >
              <div className="team-card-top">
                <div className="team-avatar">{member.initials}</div>
                <div className="team-meta">
                  <span className="team-role">{member.role}</span>
                  <h3 className="team-name">{member.name}</h3>
                  {member.handle && <span className="team-id">{member.handle}</span>}
                </div>
              </div>
              <p className="team-scope">{member.scope}</p>
              {member.githubUrl && (
                <a
                  href={member.githubUrl}
                  className="team-link"
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  github.com/MohanAbhishek29 →
                </a>
              )}
            </div>
          ))}
        </div>

        {/* Public Repository Strip */}
        <div className="repo-strip">
          <span className="repo-label">Open Repository:</span>
          <a
            href="https://github.com/MohanAbhishek29/DeepGuard_AI"
            className="repo-link"
            target="_blank"
            rel="noopener noreferrer"
          >
            github.com/MohanAbhishek29/DeepGuard_AI
          </a>
          <span className="repo-sep">·</span>
          <span className="repo-label">License:</span>
          <span className="repo-val">Proprietary · Patent Pending</span>
          <span className="repo-sep">·</span>
          <span className="repo-val">Copyright © 2026 Mohan Abhishek Gupta</span>
        </div>
      </div>
    </section>
  );
}
