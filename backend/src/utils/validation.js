const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/
const DATE_PATTERN = /^\d{4}-\d{2}-\d{2}$/

function cleanText(value) {
    return typeof value === 'string' ? value.trim().replace(/[\u0000-\u001f\u007f]/g, '') : '';
}

function validDate(value) {
    if (typeof value !== 'string' || !DATE_PATTERN.test(value)) return false;
    const date = new Date(`${value}T00:00:00.000Z`);
    return !Number.isNaN(date.valueOf()) && date.toISOString().slice(0, 10) === value;
}

function positiveAmount(value) {
    const number = typeof value === 'number' ? value : typeof value === 'string' && value.trim() ? Number(value) : NaN;
    return Number.isFinite(number) && number > 0 && number <= 9999999999.99 && Math.round(number * 100) === number * 100 ? number : null;
}

function positiveId(value) {
    const id = typeof value === 'number' ? value : /^\d+$/.test(String(value)) ? Number(value) : NaN;
    return Number.isSafeInteger(id) && id > 0 ? id : null;
}

function validateRegistration(input = {}) {
    const name = cleanText(input.name);
    const email = cleanText(input.email).toLowerCase();
    const password = typeof input.password === 'string' ? input.password : '';
    const confirmation = typeof input.passwordConfirm === 'string' ? input.passwordConfirm : '';
    if (name.length < 2 || name.length > 100) return { error: 'El nombre debe tener entre 2 y 100 caracteres.' };
    if (email.length > 150 || !EMAIL_PATTERN.test(email)) return { error: 'Ingresa un correo electrónico válido.' };
    if (password.length < 12 || !/[a-z]/.test(password) || !/[A-Z]/.test(password) || !/\d/.test(password) || !/[^A-Za-z0-9]/.test(password)) {
        return { error: 'La contraseña debe tener al menos 12 caracteres e incluir mayúscula, minúscula, número y símbolo.' };
    }
    if (password !== confirmation) return { error: 'Las contraseñas no coinciden.' };
    if (input.acceptedTerms !== true) return { error: 'Debes aceptar el aviso de privacidad y los términos.' };
    return { value: { name, email, password } };
}

function validateTransaction(input = {}) {
    const type = input.type;
    const amount = positiveAmount(input.amount);
    const categoryId = positiveId(input.categoryId);
    const transactionDate = input.transactionDate;
    const description = cleanText(input.description || '');
    if (!['income', 'expense'].includes(type)) return { error: 'El tipo debe ser ingreso o gasto.' };
    if (amount === null) return { error: 'El importe debe ser positivo y tener máximo dos decimales.' };
    if (categoryId === null) return { error: 'Selecciona una categoría válida.' };
    if (!validDate(transactionDate)) return { error: 'Selecciona una fecha válida.' };
    if (description.length > 255) return { error: 'La descripción no puede superar 255 caracteres.' };
    return { value: { type, amount, categoryId, transactionDate, description: description || null } };
}

function validateBudget(input = {}) {
    const categoryId = positiveId(input.categoryId);
    const amount = positiveAmount(input.amount);
    const month = Number(input.month);
    const year = Number(input.year);
    const description = cleanText(input.description || '');
    if (categoryId === null) return { error: 'Selecciona una categoría válida.' };
    if (amount === null) return { error: 'El límite debe ser positivo y tener máximo dos decimales.' };
    if (description.length > 255) return { error: 'La descripción no puede superar 255 caracteres.' };
    if (!Number.isInteger(month) || month < 1 || month > 12 || !Number.isInteger(year) || year < 2000 || year > 2200) return { error: 'Selecciona un mes y año válidos.' };
    return { value: { categoryId, amount, month, year, description: description || null } };
}

function validateSavingsGoal(input = {}) {
    const name = cleanText(input.name);
    const description = cleanText(input.description || '');
    const targetAmount = positiveAmount(input.targetAmount);
    if (name.length < 2 || name.length > 150) return { error: 'El nombre debe tener entre 2 y 150 caracteres.' };
    if (description.length > 500) return { error: 'La descripción de la meta no puede superar 500 caracteres.' };
    if (targetAmount === null) return { error: 'La cantidad objetivo debe ser positiva y tener máximo dos decimales.' };
    if (input.targetDate && !validDate(input.targetDate)) return { error: 'La fecha objetivo no es válida.' };
    return { value: { name, description: description || null, targetAmount, targetDate: input.targetDate || null } };
}

function validateContribution(input = {}) {
    const amount = positiveAmount(input.amount);
    const contributionDate = input.contributionDate || new Date().toISOString().slice(0, 10);
    if (amount === null) return { error: 'La aportación debe ser positiva y tener máximo dos decimales.' };
    if (!validDate(contributionDate)) return { error: 'La fecha de aportación no es válida.' };
    return { value: { amount, contributionDate } };
}

function validateProfile(input = {}) {
    const name = cleanText(input.name);
    const email = cleanText(input.email).toLowerCase();
    if (name.length < 2 || name.length > 100) return { error: 'El nombre debe tener entre 2 y 100 caracteres.' };
    if (email.length > 150 || !EMAIL_PATTERN.test(email)) return { error: 'Ingresa un correo electrónico válido.' };
    return { value: { name, email } };
}

module.exports = { validateRegistration, validateTransaction, validateBudget, validateSavingsGoal, validateContribution, validateProfile, validDate, positiveAmount, positiveId, cleanText };
