// Configuração do Firebase
const firebaseConfig = {
    apiKey: "AIzaSyAKTwMCe5sUPoZz5jwSYV1WiNmGjGxNxY8",
    authDomain: "tcciwill.firebaseapp.com",
    projectId: "tcciwill",
    storageBucket: "tcciwill.appspot.com",
    messagingSenderId: "35460029082",
    appId: "1:35460029082:web:90ae52ac65ff355d8f9d23"
};

// Inicializa o Firebase
firebase.initializeApp(firebaseConfig);
const auth = firebase.auth(); 

document.addEventListener('DOMContentLoaded', () => {
    // Verifica se o usuário está logado
    auth.onAuthStateChanged(user => {
        if (!user) {
            alert("Você precisa estar logado para cadastrar um serviço.");
            window.location.href = 'login.html';
        }
    });

    // Elementos do DOM
    const productName = document.getElementById('productName');
    const deliveryTime = document.getElementById('deliveryTime');
    const price = document.getElementById('price');
    const description = document.getElementById('description');
    const sellerName = document.getElementById('sellerName');
    
    // NOVOS ELEMENTOS PARA CATEGORIA
    const categorySelect = document.getElementById('categorySelect');
    const customCategoryGroup = document.querySelector('.custom-category-group');
    const customCategoryInput = document.getElementById('customCategory');
    
    const imageUpload = document.getElementById('imageUpload');
    const imagePreview = document.getElementById('imagePreview');
    const publishBtn = document.getElementById('publishBtn');

    let uploadedImageBase64 = "";

    // Lógica para mostrar/ocultar campo de categoria personalizada
    categorySelect.addEventListener('change', () => {
        if (categorySelect.value === 'outros') {
            customCategoryGroup.style.display = 'block';
        } else {
            customCategoryGroup.style.display = 'none';
            customCategoryInput.value = ''; // Limpa o valor se o usuário mudar de ideia
        }
        checkFormValidity();
    });

    // Lógica para pré-visualização da imagem
    imageUpload.addEventListener('change', (event) => {
        const file = event.target.files[0];
        if (file) {
            const reader = new FileReader();
            reader.onload = (e) => {
                imagePreview.src = e.target.result;
                imagePreview.style.display = 'block';
                uploadedImageBase64 = e.target.result;
                checkFormValidity();
            };
            reader.readAsDataURL(file);
        } else {
            imagePreview.src = "#";
            imagePreview.style.display = 'none';
            uploadedImageBase64 = "";
            checkFormValidity();
        }
    });

    // Função para validar o formulário e habilitar/desabilitar o botão de publicar
    const checkFormValidity = () => {
        const areTextFieldsValid = productName.value.trim() !== '' &&
                                 deliveryTime.value.trim() !== '' &&
                                 price.value.trim() !== '' &&
                                 description.value.trim() !== '' &&
                                 sellerName.value.trim() !== '';

        const isCategoryValid = (categorySelect.value !== '') &&
                                (categorySelect.value !== 'outros' || customCategoryInput.value.trim() !== '');

        const isImageUploaded = uploadedImageBase64 !== "";

        publishBtn.disabled = !(areTextFieldsValid && isCategoryValid && isImageUploaded);
    };

    // Adiciona listeners para validar o formulário em tempo real
    document.querySelectorAll('.input-field').forEach(input => {
        input.addEventListener('input', checkFormValidity);
    });
    customCategoryInput.addEventListener('input', checkFormValidity);


    // Ação do botão de publicar
    publishBtn.addEventListener('click', () => {
        const user = auth.currentUser;
        if (!user) {
            alert("Sua sessão expirou. Por favor, faça login novamente.");
            window.location.href = 'login.html';
            return;
        }

        // Determina qual valor de categoria usar (do select ou do campo personalizado)
        const productCategory = (categorySelect.value === 'outros') ? customCategoryInput.value.trim() : categorySelect.value;
        const uniqueProductId = `prod_${Date.now()}`;
        
        const product = {
            id: uniqueProductId,
            nome: productName.value.trim(),
            prazo: deliveryTime.value.trim(),
            preco: parseFloat(price.value),
            descricao: description.value.trim(),
            vendedor: sellerName.value.trim(),
            imagem: uploadedImageBase64,
            categoria: productCategory, // Novo campo de categoria
            vendedorId: user.uid,
            avaliacao: Math.floor(Math.random() * 11) / 2 + 4.0 // Avaliação inicial aleatória entre 4.0 e 5.0
        };

        try {
            const existingProductsJSON = localStorage.getItem('produtos');
            let products = existingProductsJSON ? JSON.parse(existingProductsJSON) : [];
            products.push(product);
            localStorage.setItem('produtos', JSON.stringify(products));
            alert("Serviço publicado com sucesso!");
            window.location.href = 'vendas.html';
        } catch (error) {
            console.error("Erro ao salvar no Local Storage: ", error);
            alert("Ocorreu um erro ao publicar o serviço. Verifique o console para mais detalhes.");
        }
    });

    // Roda a validação uma vez ao carregar a página
    checkFormValidity();
});