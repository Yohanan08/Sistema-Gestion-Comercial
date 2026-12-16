using System;
using System.Collections.Generic;
using System.Linq;
using System.Web;

namespace SGC_API.Models
{
    public class Producto_Precio
    {
        public int id_producto { get; set; }
        public int id_lista { get; set; }
        public decimal precio { get; set; }
    }
}