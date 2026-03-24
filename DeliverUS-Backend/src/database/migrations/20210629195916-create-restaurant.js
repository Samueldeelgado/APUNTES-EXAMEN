module.exports = {
  up: async (queryInterface, Sequelize) => { // ESTO LO CREA Y EL DOWN LO BORRA POR SI QUEREMOS VOLVER ATRÁS
    await queryInterface.createTable('Restaurants', { // AWAIT ES PARA ESPERAR A QUE SE CREE LA TABLA ANTES DE SEGUIR CON EL CÓDIGO
      id: { // SON LOS ATIBUTOS DE LA TABLA RESTAURANTS
        allowNull: false, // NO PUEDE SER NULO
        autoIncrement: true, // LO IDS SE AUTOINCREMENTAN
        primaryKey: true, // ES LA CLAVE PRIMARIA
        type: Sequelize.INTEGER // EL TIPO DE DATO ES ENTERO
      },
      name: {
        allowNull: false,
        type: Sequelize.STRING
      },
      description: {
        type: Sequelize.TEXT
      },
      address: {
        allowNull: false,
        type: Sequelize.STRING
      },
      postalCode: {
        allowNull: false,
        type: Sequelize.STRING
      },
      url: {
        type: Sequelize.STRING
      },
      shippingCosts: {
        allowNull: false,
        defaultValue: 0.0, // ES EL VALOR POR DEFECTO SI NO SE PROPORCIONA UNO, QUE PODRA SER NULL ENTONCES
        type: Sequelize.DOUBLE
      },
      averageServiceMinutes: {
        allowNull: true,
        type: Sequelize.DOUBLE
      },
      email: {
        type: Sequelize.STRING
      },
      phone: {
        type: Sequelize.STRING
      },
      logo: {
        type: Sequelize.STRING
      },
      heroImage: {
        type: Sequelize.STRING
      },
      status: {
        type: Sequelize.ENUM,
        values: [ // ASI SE DEFINE UN ENUMERADO EN SEQUELIZE, CON LOS VALORES PERMITIDOS
          'online', 
          'offline',
          'closed',
          'temporarily closed'
        ],
        defaultValue: 'offline'
      },
      createdAt: { // ESTO HAY QUE PONERLO SI O SI, PORQUE SEQUELIZE LO NECESITA PARA SABER CUANDO SE CREO EL REGISTRO, 
      // Y ASI PODER ORDENAR POR FECHA DE CREACION SI QUEREMOS
        allowNull: false,
        type: Sequelize.DATE,
        defaultValue: new Date() // LA FECHA ACTUAL
      },
      updatedAt: { 
        allowNull: false,
        type: Sequelize.DATE,
        defaultValue: new Date()
      },
      userId: { // SON LAS CLAVES FORANEAS, 
        allowNull: false,
        type: Sequelize.INTEGER,
        onDelete: 'CASCADE', // SI SE BORRA EL USUARIO, SE BORRA EL RESTAURANTE TAMBIEN
        references: {
          model: {
            tableName: 'Users' // INDICAMOS QUE ES FORANEA A LA CLAVE PRIMARIA DE LA TABLA USERS, QUE ES EL ID
          },
          key: 'id' // LA CLAVE PRIMARIA DE LA TABLA USERS
        }
      },
      restaurantCategoryId: { // OTRA VEZ EL MISMO PATRON 
        allowNull: false,
        type: Sequelize.INTEGER,
        references: { 
          model: {
            tableName: 'RestaurantCategories'
          },
          key: 'id'
        }
      }
    })
  },
  down: async (queryInterface, Sequelize) => { // POR SI QUEREMOS VOLVER ATRAS 
    // PARA EJECUTAR ESTO, TENDRIAMOS QUE HACER NPM RUN DB:MIGRATE:UNDO, Y SE BORRARIA LA TABLA RESTAURANTS
    await queryInterface.dropTable('Restaurants')
  }
}
