// Clear only an actually resolved navigation prerequisite. This does not grant
// access or change the publication/clearing owner; stale child callbacks are inert.
export function publicationNavigationNoticeAfterSave(notice,dto,current){
 if(!notice||notice.kind!=='publication_prerequisite'||!['unknown','missing','incomplete'].includes(notice.reason))return notice;
 if(!dto||dto!==current||dto.stage!=='published'||dto.permissions?.read!==true||dto.purpose!=='payroll')return notice;
 return null;
}
