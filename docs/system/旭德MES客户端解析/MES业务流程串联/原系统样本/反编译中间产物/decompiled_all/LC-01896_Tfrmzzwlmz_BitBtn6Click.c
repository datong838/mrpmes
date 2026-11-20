
void BitBtn6Click(int param_1)

{
  undefined *puVar1;
  char cVar2;
  int *in_FS_OFFSET;
  undefined1 *puVar3;
  undefined *puStack_2c;
  undefined *puStack_28;
  undefined1 *puStack_24;
  undefined1 auStack_1c [12];
  undefined1 auStack_10 [4];
  undefined4 uStack_c;
  undefined4 uStack_8;
  
  puStack_24 = &stack0xfffffffc;
  uStack_8 = 0;
  uStack_c = 0;
  puStack_28 = &UNK_00980f14;
  puStack_2c = (undefined *)*in_FS_OFFSET;
  *in_FS_OFFSET = (int)&puStack_2c;
  puVar3 = auStack_1c;
  cVar2 = FUN_005a4464(*(undefined4 *)PTR_DAT_00a7db7c,&uStack_8,&uStack_c,puVar3,auStack_10);
  if (cVar2 != '\0') {
    FUN_00451ab8(*(undefined4 *)(param_1 + 0x3e0),uStack_c);
    FUN_004048e8(param_1 + 0x440,uStack_8);
    (**(code **)(**(int **)(param_1 + 0x3dc) + 200))(*(int **)(param_1 + 0x3dc),1);
  }
  puVar1 = puStack_2c;
  *in_FS_OFFSET = (int)puVar3;
  puStack_2c = &UNK_00980f1b;
  FUN_004048b8(&uStack_c,2,puVar1);
  return;
}

