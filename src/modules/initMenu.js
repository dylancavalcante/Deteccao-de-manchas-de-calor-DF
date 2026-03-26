export function initMenu() {
  // Puxa todos os botões da barra lateral
  const botoes = document.querySelectorAll('.nav-btn');
  const resumoSidebar = document.getElementById('resumo-sidebar');
  
  botoes.forEach(btn => {
    btn.addEventListener('click', (e) => {
      // 1. Remove a classe 'active' de todos os botões
      botoes.forEach(b => b.classList.remove('active'));
      
      // 2. Adiciona a classe 'active' apenas no botão que foi clicado
      e.target.classList.add('active');

      // 3. Muda a classe do <body> baseada no ID do botão
      // Exemplo: 'btn-cenarios' transforma-se em 'aba-cenarios'
      const nomeAba = e.target.id.replace('btn-', 'aba-'); 
      document.body.className = nomeAba;

      // 4. Regra de segurança: Se sairmos da aba de contexto, escondemos a barra de texto direita
      if (nomeAba !== 'aba-contexto' && resumoSidebar) {
         resumoSidebar.classList.add('escondido');
      }
    });
  });

  // Define o estado inicial da aplicação quando a página carrega
  document.body.className = 'aba-cenarios';
}