import MemberCard from "@components/MemberCard";

const MemberCardList = ({ members, handleTagClick }) => {
  const filteredMembers = (members || []).filter((member) => {
    const status = typeof member?.status === "string" ? member.status.toLowerCase() : "";
    return status !== "ekskludert" && status !== "exkludert";
  });

  if (filteredMembers.length === 0) {
    return <p className="connect-empty">Ingen medlemmer funnet.</p>;
  }

  return (
    <div className="connect-grid">
      {filteredMembers.map((item) => (
        <MemberCard
          key={item.id}
          id={item.id}
          data={item}
          handleTagClick={handleTagClick}
        />
      ))}
    </div>
  );
};

export default MemberCardList;
