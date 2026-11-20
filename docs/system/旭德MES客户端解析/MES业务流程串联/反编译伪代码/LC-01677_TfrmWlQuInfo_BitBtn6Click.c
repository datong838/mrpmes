
void BitBtn6Click(int param_1)

{
  undefined *puVar1;
  char cVar2;
  int *in_FS_OFFSET;
  undefined1 *puVar3;
  undefined *puStack_28;
  undefined *puStack_24;
  undefined1 *puStack_20;
  undefined4 uStack_18;
  undefined1 auStack_14 [8];
  undefined1 auStack_c [4];
  undefined4 uStack_8;
  
  puStack_20 = &stack0xfffffffc;
  uStack_8 = 0;
  uStack_18 = 0;
  puStack_24 = &UNK_00974d51;
  puStack_28 = (undefined *)*in_FS_OFFSET;
  *in_FS_OFFSET = (int)&puStack_28;
  puVar3 = auStack_14;
  cVar2 = FUN_005a4464(*(undefined4 *)PTR_DAT_00a7db7c,&uStack_18,&uStack_8,puVar3,auStack_c);
  if (cVar2 != '\0') {
    FUN_00451ab8(*(undefined4 *)(param_1 + 0x37c),uStack_8);
    (**(code **)(**(int **)(param_1 + 0x378) + 200))(*(int **)(param_1 + 0x378),1);
  }
  puVar1 = puStack_28;
  *in_FS_OFFSET = (int)puVar3;
  puStack_28 = &UNK_00974d58;
  FUN_00404894(&uStack_18,puVar3,puVar1);
  FUN_00404894(&uStack_8);
  return;
}

