using System;
using System.Collections.Generic;
using System.Data.SqlClient;
using SGC_API.Models;

namespace SGC_API.Data
{
    public class Cotizacion_DetalleData
    {
        // 1. REGISTRAR DETALLE DE COTIZACIÓN
        public static bool registrarCotizacionDetalle(Cotizacion_Detalle oDetalle)
        {
            ConexionBD objEst = new ConexionBD();
            string sentencia = $"EXECUTE usp_cotizacion_detalle_registrar {oDetalle.id_cotizacion}, {oDetalle.id_producto}, {oDetalle.cantidad}, {oDetalle.precio_unitario}, {oDetalle.subtotal}";

            if (!objEst.EjecutarSentencia(sentencia, false))
            {
                objEst.CerrarConexion(); // libera la conexión con SQL Server
                objEst = null;
                return false;
            }
            objEst.CerrarConexion(); // libera la conexión con SQL Server
            objEst = null;
            return true;
        }

        // 2. ACTUALIZAR DETALLE DE COTIZACIÓN
        public static bool actualizarCotizacionDetalle(Cotizacion_Detalle oDetalle)
        {
            ConexionBD objEst = new ConexionBD();
            string sentencia = $"EXECUTE usp_cotizacion_detalle_actualizar {oDetalle.id_detalle}, {oDetalle.id_cotizacion}, {oDetalle.id_producto}, {oDetalle.cantidad}, {oDetalle.precio_unitario}, {oDetalle.subtotal}";

            if (!objEst.EjecutarSentencia(sentencia, false))
            {
                objEst.CerrarConexion(); // libera la conexión con SQL Server
                objEst = null;
                return false;
            }
            objEst.CerrarConexion(); // libera la conexión con SQL Server
            objEst = null;
            return true;
        }

        // 3. ELIMINAR DETALLE DE COTIZACIÓN
        public static bool eliminarCotizacionDetalle(int id)
        {
            ConexionBD objEst = new ConexionBD();
            string sentencia = $"EXECUTE usp_cotizacion_detalle_eliminar {id}";

            if (!objEst.EjecutarSentencia(sentencia, false))
            {
                objEst.CerrarConexion(); // libera la conexión con SQL Server
                objEst = null;
                return false;
            }
            objEst.CerrarConexion(); // libera la conexión con SQL Server
            objEst = null;
            return true;
        }

        // 4. LISTAR DETALLES DE COTIZACIÓN
        public static List<Cotizacion_Detalle> Listar()
        {
            List<Cotizacion_Detalle> oLista = new List<Cotizacion_Detalle>();
            ConexionBD objEst = new ConexionBD();
            string sentencia = "EXECUTE usp_cotizacion_detalle_listar";

            if (objEst.Consultar(sentencia, false))
            {
                SqlDataReader dr = objEst.Reader;
                while (dr.Read())
                {
                    oLista.Add(new Cotizacion_Detalle()
                    {
                        id_detalle = Convert.ToInt32(dr["id_detalle"]),
                        id_cotizacion = Convert.ToInt32(dr["id_cotizacion"]),
                        id_producto = Convert.ToInt32(dr["id_producto"]),
                        cantidad = Convert.ToInt32(dr["cantidad"]),
                        precio_unitario = Convert.ToDecimal(dr["precio_unitario"]),
                        subtotal = Convert.ToDecimal(dr["subtotal"])
                    });
                }
            }
            objEst.CerrarConexion(); // libera la conexión con SQL Server
            return oLista;
        }

        // 5. OBTENER DETALLE POR ID
        public static List<Cotizacion_Detalle> Obtener(int id)
        {
            List<Cotizacion_Detalle> oLista = new List<Cotizacion_Detalle>();
            ConexionBD objEst = new ConexionBD();
            string sentencia = $"EXECUTE usp_cotizacion_detalle_consultar @id_detalle = {id}";

            if (objEst.Consultar(sentencia, false))
            {
                SqlDataReader dr = objEst.Reader;
                while (dr.Read())
                {
                    oLista.Add(new Cotizacion_Detalle()
                    {
                        id_detalle = Convert.ToInt32(dr["id_detalle"]),
                        id_cotizacion = Convert.ToInt32(dr["id_cotizacion"]),
                        id_producto = Convert.ToInt32(dr["id_producto"]),
                        cantidad = Convert.ToInt32(dr["cantidad"]),
                        precio_unitario = Convert.ToDecimal(dr["precio_unitario"]),
                        subtotal = Convert.ToDecimal(dr["subtotal"])
                    });
                }
            }
            objEst.CerrarConexion(); // libera la conexión con SQL Server
            return oLista;
        }
    }
}