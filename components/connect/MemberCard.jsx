import Image from "next/image";
import Link from "next/link";

const MemberCard = ({ id, data, handleTagClick }) => {
  const {
    firstName,
    lastName,
    admissionDate,
    status,
    study,
    boardRole,
    properties,
    photoUrl,
  } = data;

  const propertiesList = Array.isArray(properties)
    ? properties
    : properties
    ? properties.split(",").map((p) => p.trim()).filter(Boolean)
    : [];

  const displayedProperties = propertiesList.slice(0, 4);
  const hasMore = propertiesList.length > 4;

  const role = boardRole || status;
  const roleClass = boardRole ? "" : "muted";

  return (
    <Link href={`/connect/profile/${id}`} className="connect-card">
      <div className="connect-card__top">
        <Image
          src={photoUrl || "/assets/images/logo_white.png"}
          unoptimized
          alt=""
          aria-hidden="true"
          width={56}
          height={56}
          className="connect-card__avatar"
        />
        <div>
          <div className="connect-card__name">
            {firstName} {lastName}
          </div>
          {role && (
            <div className={`connect-card__role ${roleClass}`}>{role}</div>
          )}
        </div>
      </div>

      <div className="connect-card__meta">
        {admissionDate && <span>Opptak {admissionDate}</span>}
        {study && <span>{study}</span>}
      </div>

      {displayedProperties.length > 0 && (
        <div className="connect-card__tags">
          {displayedProperties.map((property) => (
            <span
              key={property}
              className="connect-card__tag"
              role={handleTagClick ? "button" : undefined}
              tabIndex={handleTagClick ? 0 : undefined}
              aria-label={handleTagClick ? `Søk på ${property}` : undefined}
              onClick={(e) => {
                if (handleTagClick) {
                  e.preventDefault();
                  handleTagClick(property);
                }
              }}
              onKeyDown={(e) => {
                if (handleTagClick && (e.key === "Enter" || e.key === " ")) {
                  e.preventDefault();
                  handleTagClick(property);
                }
              }}
            >
              {property}
            </span>
          ))}
          {hasMore && (
            <span className="connect-card__tag-more">
              +{propertiesList.length - displayedProperties.length}
            </span>
          )}
        </div>
      )}
    </Link>
  );
};

export default MemberCard;
