# Security and data handling

Reelflow is a single-user local application, not a hardened public service. It binds to loopback and checks local Host and mutation Origin values. Do not port-forward, reverse-proxy or expose it to the internet.

`local-data/` contains the database, media, logs and dedicated browser profile. That profile includes login/session material even though the app does not collect Instagram passwords or OTPs. Protect it with normal operating-system account and disk protections. Back it up privately while the service is stopped.

Never commit passwords, OTPs, cookies, tokens, databases, private media or session profiles. Ignore rules cannot protect files already tracked or deliberately force-added; inspect staged changes before publication.

Login and challenges happen on Instagram. The app does not bypass security controls. Log out within the dedicated browser to remove its saved account access.

For exploitable issues, use GitHub private vulnerability reporting if enabled. Otherwise use a private contact option on the maintainer's GitHub profile. Do not put secrets or private account information in public issues. Ordinary bugs should include sanitized reproduction steps.

Reelflow is independent of Instagram/Meta. Review platform terms, media rights, dependency licenses and relevant security advisories when operating or extending it.
