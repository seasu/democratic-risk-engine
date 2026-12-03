/* Read the chapter markers written by Civic Journey. Public tools remain open to everyone. */
function getLearningProgress() {
  function read(key, maximum) {
    const value = Number(localStorage.getItem(key));
    return Number.isInteger(value) && value >= 0 && value <= maximum ? value : 0;
  }
  try {
    return Math.max(read('dre.civic-journey.harbor.v2', 6), read('dre.civic-journey.chapter-one.v1', 3));
  } catch {
    return 0;
  }
}
