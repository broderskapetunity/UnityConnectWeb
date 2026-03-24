import MemberCard from "@components/MemberCard";

const MemberCardList = ({ members, handleTagClick }) => {
  const filteredMembers = (members || []).filter((member) => {
    const status = typeof member?.status === "string" ? member.status.toLowerCase() : "";
    return status !== "ekskludert" && status !== "exkludert";
  });

  if (filteredMembers.length === 0) {
    return <p className="text-center">Ingen medlemmer funnet.</p>;
  }

  return (
    <div className="mt-16 prompt_layout">
      {filteredMembers.map((item) => (
        <MemberCard key={item.id} id={item.id} data={item} handleTagClick={handleTagClick} />
      ))}
    </div>
  );
};

export default MemberCardList;
