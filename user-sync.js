document.addEventListener('DOMContentLoaded', () => {
  const isLoginPage = window.location.pathname.endsWith('studytime.html') || window.location.pathname.endsWith('/');
  const userJson = localStorage.getItem('studytime_user');
  
  if (!userJson) {
    if (!isLoginPage) {
      window.location.href = 'studytime.html';
    }
    return;
  }

  const user = JSON.parse(userJson);

  // If we are on the login page but already logged in, redirect to dashboard
  if (isLoginPage) {
    window.location.href = 'studytime-dashboard.html';
    return;
  }

  // Update elements in the DOM if they exist
  
  // Dashboard greeting
  const greetingName = document.getElementById('user-greeting-name');
  if (greetingName) {
    // Show only the first name for the greeting
    const firstName = user.name.split(' ')[0];
    greetingName.textContent = firstName;
  }

  // Profile display info
  const profileName = document.getElementById('display-name');
  if (profileName) profileName.textContent = user.name;
  
  const profileEmail = document.getElementById('display-email');
  if (profileEmail) profileEmail.textContent = user.email;

  const profileDni = document.getElementById('display-dni');
  if (profileDni) profileDni.textContent = user.dni || 'No especificado';
  
  const profileSede = document.getElementById('display-sede');
  if (profileSede) profileSede.textContent = user.sede || 'No especificada';
  
  const profilePrograma = document.getElementById('display-programa');
  if (profilePrograma) profilePrograma.textContent = user.programa || 'No especificado';

  // Avatar photos
  const avatars = document.querySelectorAll('.avatar, .avatar-sync'); // Assuming we add a class or use the existing ones
  avatars.forEach(avatar => {
    if (user.photo) {
      avatar.style.backgroundImage = `url(${user.photo})`;
      avatar.style.backgroundSize = 'cover';
      avatar.style.backgroundPosition = 'center';
      avatar.innerHTML = ''; // clear svg inside if present
    }
  });
});
