

const formatDateHandler = (dateString) => {
const date = new Date(dateString);

// Format it to a readable format like 'February 2, 2025 00:43 AM'
const formattedDate = date.toLocaleString('en-US', {
  weekday: 'long',
  year: 'numeric',
  month: 'long',
  day: 'numeric',
  hour: '2-digit',
  minute: '2-digit',
  hour12: true,
});
return formattedDate
}


export default formatDateHandler