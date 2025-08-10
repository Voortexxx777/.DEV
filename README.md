dade = int(input('Para entrar você precisar ser mair de 18, qual asua idade? '))
if idade < 18:
    faltam = 100 - idade
    print(f'Menor de idade')
elif idade > 18:
    print('Você e maior de idade')
