# 🎮 Gaming TODOs - Gestor de Misiones

Aplicación web responsive con temática gaming para gestionar tareas consumiendo una API REST. Stack: **Bootstrap 5** + **JavaScript ES6** + **CSS Gaming**.

## 🌐 API Endpoint
```
https://todoapitest.juansegaliz.com/todos
```

## ✅ Operaciones CRUD
- **CREATE** - `POST /todos` - Crear tareas
- **READ** - `GET /todos` - Listar todas
- **READ** - `GET /todos/{id}` - Ver individual  
- **UPDATE** - `PUT /todos/{id}` - Actualizar
- **DELETE** - `DELETE /todos/{id}` - Eliminar

## 🎯 Funcionalidades
- ✅ **Gestión completa** - Crear, listar, editar, completar, eliminar
- ✅ **Filtros** - Por prioridad y estado
- ✅ **Responsive** - Bootstrap Grid (móvil, tablet, desktop)
- ✅ **Gaming UI** - Cards, modals, toasts con tema gaming
- ✅ **Notificaciones** - Toast feedback en tiempo real

## 🎨 Arquitectura
- **70% Bootstrap** - Grid, Cards, Modals, Forms, Buttons
- **30% CSS Custom** - Gaming colors, hover effects, Orbitron font

## 🚀 Uso
1. Ejecutar `start-server.bat` o abrir `index.html`
2. Gestionar tus gaming quests desde la interfaz

## 📁 Estructura
```
├── index.html          # UI Bootstrap con componentes gaming
├── styles.css          # Override variables Bootstrap + gaming theme  
├── script.js           # API integration + Bootstrap interactions
└── start-server.bat    # Servidor local opcional
```

---
*Gestor de TODOs con API REST + Bootstrap + Gaming Theme* 🎮